// Hooks de React: useState para estado local y useMemo para cálculos derivados de listas/filtros
import { useMemo, useState } from "react";
// Datos ficticios con empresas distribuidas por provincias para probar el mapa y los filtros
import { MOCK_COMPANIES_ALL_PROVINCES } from "../../data/mockCompaniesAllProvinces.js";
// Componente hijo que pinta el mapa de calor de España con ECharts
import DashboardHeatmap from "./components/DashboardHeatmap.jsx";
// Utilidad externa que genera y abre la ficha imprimible para descargar como PDF
import { downloadCompanyPdf } from "../../utils/companyPdf.js";
// Hoja de estilos externa (sin CSS inline en JSX)
import "./Dashboard.scss";

// Extrae el entorno (Windows, Mac, Linux, M365, etc.) según cómo venga en el JSON de cada empresa
function getEnvironment(company) {
  // Revisa las claves más habituales donde puede venir el entorno o sistema operativo
  const raw =
    company.entorno ||
    company.os ||
    company.sistema_operativo ||
    company.infraestructura?.entorno ||
    company.tecnologia?.entorno;

  // Si es un array (ej. ["Windows", "Mac"]), une los elementos en texto
  if (Array.isArray(raw)) return raw.join(", ") || "No especificado";
  // Si es un objeto (ej. { windows: true, mac: false }), toma las claves activas
  if (typeof raw === "object" && raw !== null) {
    return (
      Object.entries(raw)
        .filter(([, v]) => Boolean(v))
        .map(([k]) => k)
        .join(", ") || "No especificado"
    );
  }
  // Si es texto o número, lo devuelve como string; si falta, devuelve "No especificado"
  return raw ? String(raw) : "No especificado";
}

// Calcula la puntuación de oportunidad (0 a 100) a partir de los datos de la empresa
function getOpportunityScore(company) {
  // Si el JSON ya incluye un score numérico explícito, lo normaliza entre 0 y 100
  const explicit =
    company.oportunidad_score ??
    company.probabilidad ??
    company.score_oportunidad;

  if (typeof explicit === "number" && !Number.isNaN(explicit)) {
    return Math.max(0, Math.min(100, explicit));
  }

  // Cálculo de respaldo cuando no hay score explícito: base + tamaño + entorno + crecimiento
  let score = 35;
  const employees = Number(company.empleados) || 0;
  if (employees >= 50) score += 30;
  else if (employees >= 15) score += 20;
  else if (employees >= 5) score += 10;

  const env = getEnvironment(company).toLowerCase();
  if (env.includes("windows") || env.includes("microsoft") || env.includes("365")) {
    score += 20;
  }
  if (env.includes("mac") || env.includes("apple")) {
    score += 10;
  }

  const growth = Number(company.crecimiento_ventas) || 0;
  if (growth > 10) score += 10;

  // Acota siempre el resultado entre 0 y 100
  return Math.max(0, Math.min(100, score));
}

// Convierte el score numérico (0-100) en una etiqueta comercial clara
function getPriorityLabel(score) {
  if (score >= 70) return "Alta oportunidad";
  if (score >= 45) return "Media oportunidad";
  return "Baja oportunidad";
}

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
  const enrichedCompanies = useMemo(() => {
    return companies.map((item, idx) => {
      const score = getOpportunityScore(item);
      return {
        ...item, // Mantiene intactos todos los campos originales del objeto
        _id: item.id || item.dominio || `${item.razon_social || "emp"}-${idx}`,
        _score: score,
        _priority: getPriorityLabel(score),
        _environment: getEnvironment(item),
      };
    });
  }, [companies]);

  // Agrupa las empresas por provincia para calcular oportunidad media, total y alta oportunidad
  const provinceStats = useMemo(() => {
    const mapByProvince = new Map();

    for (const item of enrichedCompanies) {
      const prov = (item.provincia || "").trim();
      if (!prov) continue; // Ignora registros sin provincia

      if (!mapByProvince.has(prov)) {
        mapByProvince.set(prov, {
          name: prov,
          total: 0,
          sumScore: 0,
          highCount: 0,
        });
      }

      const entry = mapByProvince.get(prov);
      entry.total += 1; // Cuenta una empresa más en esa provincia
      entry.sumScore += item._score; // Suma su score al acumulado provincial
      if (item._score >= 70) entry.highCount += 1; // Suma si es de alta oportunidad
    }

    // Devuelve el array con el formato que espera DashboardHeatmap
    return Array.from(mapByProvince.values()).map((entry) => ({
      name: entry.name,
      value: Math.round(entry.sumScore / entry.total),
      total: entry.total,
      highCount: entry.highCount,
    }));
  }, [enrichedCompanies]);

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
      <header className="hs-dashboard__topbar">
        <div>
          <h1>Prospección comercial — Hornetsecurity</h1>
          <p>
            {selectedProvince
              ? `Filtrado por provincia: ${selectedProvince} (ordenado de mayor a menor oportunidad)`
              : "Vista global de empresas (ordenado de mayor a menor oportunidad)"}
          </p>
        </div>

        {/* Input controlado para buscar empresas por dominio */}
        <label className="hs-domain-search">
          <span>Buscar por dominio</span>
          <input
            type="search"
            value={domainQuery}
            onChange={(e) => setDomainQuery(e.target.value)}
            placeholder="Ej. empresa.es"
          />
        </label>
      </header>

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
        <section className="hs-col-right" aria-label="Listado de empresas">
          <div className="hs-list-header">
            <h2>
              {selectedProvince
                ? `Empresas en ${selectedProvince}`
                : "Listado global de empresas"}
            </h2>
            <span>{visibleCompanies.length} resultados</span>
          </div>

          {/* Estados de carga, error o sin resultados */}
          {loading && <p className="hs-feedback">Cargando empresas...</p>}
          {loadError && (
            <p className="hs-feedback hs-feedback--error" role="alert">
              No se pudieron cargar las empresas.
            </p>
          )}
          {!loading && !loadError && visibleCompanies.length === 0 && (
            <p className="hs-feedback">
              No hay empresas que coincidan con el filtro actual.
            </p>
          )}

          {/* Listado de subtarjetas de empresas */}
          <div className="hs-cards-grid">
            {visibleCompanies.map((item) => (
              <article className="hs-company-card" key={item._id}>
                {/* Encabezado de la subtarjeta: nombre y prioridad */}
                <div className="hs-company-card__top">
                  <h3>{item.razon_social || "Sin razón social"}</h3>
                  <span className="hs-badge">
                    {item._priority} ({item._score})
                  </span>
                </div>

                {/* Campos principales solicitados para el comercial */}
                <dl className="hs-company-card__data">
                  <div>
                    <dt>Dominio</dt>
                    <dd>{item.dominio || "—"}</dd>
                  </div>
                  <div>
                    <dt>Provincia</dt>
                    <dd>{item.provincia || "—"}</dd>
                  </div>
                  <div>
                    <dt>Sector</dt>
                    <dd>{item.sector || "—"}</dd>
                  </div>
                  <div>
                    <dt>Empleados</dt>
                    <dd>{item.empleados ?? "—"}</dd>
                  </div>
                  <div>
                    <dt>Entorno</dt>
                    <dd>{item._environment}</dd>
                  </div>
                </dl>

                {/* Botón "+ info" para abrir el detalle completo */}
                <div className="hs-company-card__actions">
                  <button
                    type="button"
                    className="hs-btn-primary"
                    onClick={() => setSelectedCompany(item)}
                  >
                    + info
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      {/* Modal con toda la información de la empresa y descarga de PDF */}
      {selectedCompany && (
        <div
          className="hs-modal-backdrop"
          onMouseDown={(e) => {
            // Cierra el modal solo si se pulsa sobre el fondo oscuro, no dentro de la caja
            if (e.target === e.currentTarget) setSelectedCompany(null);
          }}
        >
          <div className="hs-modal" role="dialog" aria-modal="true">
            <header className="hs-modal__header">
              <div>
                <h2>{selectedCompany.razon_social || selectedCompany.dominio}</h2>
                <p>
                  {selectedCompany.dominio || "Sin dominio"} ·{" "}
                  {selectedCompany._priority} ({selectedCompany._score}/100)
                </p>
              </div>
              <div className="hs-modal__header-actions">
                {/* Genera e imprime/guarda como PDF la ficha completa */}
                <button
                  type="button"
                  className="hs-btn-pdf"
                  onClick={() =>
                    downloadCompanyPdf(
                      selectedCompany,
                      selectedCompany._environment,
                      selectedCompany._score,
                      selectedCompany._priority
                    )
                  }
                >
                  Descargar PDF
                </button>
                {/* Cierra el modal */}
                <button
                  type="button"
                  className="hs-btn-close"
                  onClick={() => setSelectedCompany(null)}
                  aria-label="Cerrar"
                >
                  ×
                </button>
              </div>
            </header>

            {/* Muestra todas las propiedades del objeto excluyendo las auxiliares con "_" */}
            <div className="hs-modal__body">
              {Object.entries(selectedCompany)
                .filter(([key]) => !key.startsWith("_"))
                .map(([key, value]) => (
                  <div className="hs-modal__row" key={key}>
                    <strong>{key}</strong>
                    <div>
                      {typeof value === "object" && value !== null ? (
                        // Si el campo es un objeto o array, lo mostramos formateado con indentación
                        <pre>{JSON.stringify(value, null, 2)}</pre>
                      ) : (
                        // Si es un valor simple (texto, número, booleano), lo mostramos como texto
                        <span>{String(value ?? "—")}</span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}