// Hooks de React: useEffect para sincronizar con el backend, useState para estado local y useMemo para cálculos derivados
import { useEffect, useMemo, useState } from "react";
// Datos ficticios con empresas distribuidas por provincias para probar el mapa y los filtros
import { MOCK_COMPANIES_ALL_PROVINCES } from "../../data/mockCompaniesAllProvinces.js";
// Servicio de acceso a las rutas de Data del backend (/data/potenciales, /data/mapa-calor, etc.)
import dataService from "../../services/data.service.js";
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

// Adapta un registro de la API ({ empresa, recomendacion, nota_producto } o fila plana) al formato de empresa esperado
function normalizeApiCompany(raw, idx = 0) {
  if (!raw || typeof raw !== "object") return null;

  const emp =
    raw.empresa && typeof raw.empresa === "object" ? raw.empresa : raw;
  const rec =
    raw.recomendacion && typeof raw.recomendacion === "object"
      ? raw.recomendacion
      : {};
  const explicitNote =
    typeof raw.nota_producto === "number"
      ? raw.nota_producto
      : typeof raw["nota producto"] === "number"
        ? raw["nota producto"]
        : null;

  return {
    ...emp,
    id: emp.id || emp.dominio || rec.dominio || `company-${idx}`,
    dominio: emp.dominio || rec.dominio || "",
    razon_social: emp.razon_social || emp.dominio || "Sin razón social",
    provincia: emp.provincia || "",
    sector: emp.sector || "",
    empleados: emp.empleados ?? null,
    // Conservamos datos de recomendación/nota si la API los envía para usarlos al enriquecer o en el modal
    _apiScore:
      typeof rec.lead_score === "number" ? rec.lead_score : explicitNote,
    _apiSegmento: rec.segmento || null,
    _apiNba: rec.nba || null,
    _apiPlan: rec.plan_recomendado || null,
    _recomendacion: Object.keys(rec).length ? rec : null,
  };
}

// Agrupa las celdas de /data/mapa-calor (por provincia + sector) al formato que espera DashboardHeatmap
function buildStatsFromHeatmapApi(rows = []) {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  const grouped = new Map();

  for (const row of rows) {
    const prov = (row?.provincia || "").trim();
    if (!prov) continue;

    const count = Number(row?.empresas_llamar) || 0;
    const highCount = Number(row?.segmento_alta) || 0;
    const avgNote = Number(row?.nota_media) || 0;

    if (!grouped.has(prov)) {
      grouped.set(prov, {
        name: prov,
        total: 0,
        highCount: 0,
        weightedScoreSum: 0,
      });
    }

    const current = grouped.get(prov);
    current.total += count;
    current.highCount += highCount;
    current.weightedScoreSum += avgNote * count;
  }

  return Array.from(grouped.values()).map((entry) => ({
    name: entry.name,
    value:
      entry.total > 0
        ? Math.round(entry.weightedScoreSum / entry.total)
        : 0,
    total: entry.total,
    highCount: entry.highCount,
  }));
}

export default function Dashboard() {
  // Estado principal inicializado con los mocks locales como respaldo seguro
  const [companies, setCompanies] = useState(MOCK_COMPANIES_ALL_PROVINCES);
  // Filas crudas devueltas por GET /data/mapa-calor cuando el backend responda
  const [heatmapRows, setHeatmapRows] = useState([]);
  // Estado con la provincia seleccionada en el mapa ("" = vista global sin filtrar por provincia)
  const [selectedProvince, setSelectedProvince] = useState("");
  // Estado con el texto de búsqueda por dominio
  const [domainQuery, setDomainQuery] = useState("");
  // Estado con la empresa abierta en el modal "+ info" (null = modal cerrado)
  const [selectedCompany, setSelectedCompany] = useState(null);
  // Estado de carga mientras se consultan las rutas del backend
  const [loading, setLoading] = useState(false);
  // Estado de error de carga cuando falla la petición a la API
  const [loadError, setLoadError] = useState(false);

  // Consulta las rutas de Data en el backend y actualiza los datos cuando haya respuesta válida
  useEffect(() => {
    let isMounted = true;

    async function fetchDashboardData() {
      setLoading(true);
      setLoadError(false);

      try {
        // Pedimos potenciales (oportunidades ordenadas por lead_score) y celdas del mapa de calor
        const [potencialesRes, heatmapRes] = await Promise.all([
          dataService.getDataPotenciales({
                                        limit: 200,
                                        offset: 0,
                                        segmento: "alta", // o "media" / "baja"
                                        }),
          dataService.getDataMapaCalor(),
        ]);

        if (!isMounted) return;

        const rawList = Array.isArray(potencialesRes?.datos)
          ? potencialesRes.datos
          : Array.isArray(potencialesRes)
            ? potencialesRes
            : [];

        const normalizedList = rawList
          .map((item, idx) => normalizeApiCompany(item, idx))
          .filter(Boolean);

        // Si el backend ya devuelve datos reales, reemplazamos los mocks; si viene vacío, mantenemos mocks
        if (normalizedList.length > 0) {
          setCompanies(normalizedList);
        }

        if (Array.isArray(heatmapRes?.datos)) {
          setHeatmapRows(heatmapRes.datos);
        }
      } catch {
        if (!isMounted) return;
        // Mantenemos los mocks cargados para no dejar la pantalla vacía mientras se estabiliza la API
        setLoadError(true);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Enriquecemos cada empresa con identificador único, score, prioridad y entorno legible
  const enrichedCompanies = useMemo(() => {
    const baseEnriched = enrichCompanies(companies);

    // Si la API trae lead_score/nota_producto o segmento, respetamos ese valor en _score y _priority
    return baseEnriched.map((item) => {
      const score =
        typeof item._apiScore === "number"
          ? Math.max(0, Math.min(100, Math.round(item._apiScore)))
          : item._score;

      const priority =
        item._apiSegmento === "alta"
          ? "Alta oportunidad"
          : item._apiSegmento === "media"
            ? "Media oportunidad"
            : item._apiSegmento === "baja"
              ? "Baja oportunidad"
              : item._priority;

      const environment =
        item._apiNba || item._apiPlan
          ? `${item._apiNba || ""}${item._apiNba && item._apiPlan ? " · " : ""}${item._apiPlan || ""}`
          : item._environment;

      return {
        ...item,
        _score: score,
        _priority: priority,
        _environment: environment,
      };
    });
  }, [companies]);

  // Usa las cifras agregadas de /data/mapa-calor si están disponibles; si no, las calcula desde las empresas
  const provinceStats = useMemo(() => {
    const apiStats = buildStatsFromHeatmapApi(heatmapRows);
    return apiStats.length > 0
      ? apiStats
      : buildProvinceStats(enrichedCompanies);
  }, [heatmapRows, enrichedCompanies]);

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