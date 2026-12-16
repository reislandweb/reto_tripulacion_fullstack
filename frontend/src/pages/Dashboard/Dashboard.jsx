// Hooks de React: useState para estado local y useMemo para cálculos derivados de listas/filtros
import { useMemo, useState } from "react";
// Datos ficticios con empresas distribuidas por provincias para probar el mapa y los filtros
import { MOCK_COMPANIES_ALL_PROVINCES } from "../../data/mockCompaniesAllProvinces.js";
// Componente hijo que pinta el mapa de calor de España con ECharts
import DashboardHeatmap from "./components/DashboardHeatmap.jsx";
// Componente hijo con la cabecera superior y el buscador por dominio
import DashboardTopbar from "./components/DashboardTopbar.jsx";
// Componente hijo con el listado de empresas y sus estados
import CompanyListSection from "./components/CompanyListSection.jsx";
// Componente hijo con el modal de detalle de empresa y exportación a PDF
import CompanyDetailModal from "./components/CompanyDetailModal.jsx";
// Utilidad externa que genera y abre la ficha imprimible para descargar como PDF
import { downloadCompanyPdf } from "../../utils/companyPdf.js";
// Utilidades de cálculo de score, prioridad, enriquecimiento y estadísticas provinciales
import {
  enrichCompanies,
  buildProvinceStats,
} from "../../utils/companyScoring.js";
// Hoja de estilos externa (sin CSS inline en JSX)
import "./Dashboard.scss";

export default function Dashboard() {
  // Estado principal inicializado con los mocks locales (sin useEffect síncrono)
  const [companies] = useState(MOCK_COMPANIES_ALL_PROVINCES);
  // Estado con la provincia seleccionada en el mapa ("" = vista global sin filtrar por provincia)
  const [selectedProvince, setSelectedProvince] = useState("");
  // Estado con el texto de búsqueda por dominio
  const [domainQuery, setDomainQuery] = useState("");
  // Estado con la empresa abierta en el modal "+ info" (null = modal cerrado)
  const [selectedCompany, setSelectedCompany] = useState(null);
  // Estado de carga (false en mocks locales; pasará a true al conectar la API real)
  const [loading] = useState(false);
  // Estado de error de carga
  const [loadError] = useState(false);

  // Enriquecemos cada empresa con identificador único, score, prioridad y entorno legible
  const enrichedCompanies = useMemo(
    () => enrichCompanies(companies),
    [companies]
  );

  // Agrupa las empresas por provincia para calcular oportunidad media, total y alta oportunidad
  const provinceStats = useMemo(
    () => buildProvinceStats(enrichedCompanies),
    [enrichedCompanies]
  );

  // Filtra por provincia y dominio, y ordena de mayor a menor oportunidad de venta
  const visibleCompanies = useMemo(() => {
    const cleanDomain = domainQuery.trim().toLowerCase();
    const cleanProvince = selectedProvince.trim().toLowerCase();

    return enrichedCompanies
      .filter((item) => {
        // Filtra por provincia si hay una seleccionada
        const matchesProvince =
          !cleanProvince ||
          (item.provincia || "").trim().toLowerCase() === cleanProvince;

        // Filtra por coincidencia parcial en el dominio si el usuario escribió algo
        const matchesDomain =
          !cleanDomain ||
          (item.dominio || "").toLowerCase().includes(cleanDomain);

        return matchesProvince && matchesDomain;
      })
      // Orden descendente por _score: primero las de mayor oportunidad
      .sort((a, b) => b._score - a._score);
  }, [enrichedCompanies, selectedProvince, domainQuery]);

  return (
    <div className="hs-dashboard">
      {/* Cabecera superior con título, estado del filtro y buscador por dominio */}
      <DashboardTopbar
        selectedProvince={selectedProvince}
        domainQuery={domainQuery}
        onDomainChange={setDomainQuery}
      />

      {/* Layout principal dividido en dos columnas (50% mapa / 50% listado) */}
      <main className="hs-dashboard__split">
        {/* Mitad izquierda: mapa interactivo por provincias */}
        <section className="hs-col-left" aria-label="Mapa de España">
          <DashboardHeatmap
            provinceStats={provinceStats}
            selectedProvince={selectedProvince}
            onSelectProvince={setSelectedProvince}
          />
        </section>

        {/* Mitad derecha: listado global o filtrado por provincia */}
        <CompanyListSection
          visibleCompanies={visibleCompanies}
          selectedProvince={selectedProvince}
          loading={loading}
          loadError={loadError}
          onSelectCompany={setSelectedCompany}
        />
      </main>

      {/* Modal con toda la información de la empresa y descarga de PDF */}
      <CompanyDetailModal
        company={selectedCompany}
        onClose={() => setSelectedCompany(null)}
        onDownloadPdf={(company) =>
          downloadCompanyPdf(
            company,
            company._environment,
            company._score,
            company._priority
          )
        }
      />
    </div>
  );
}