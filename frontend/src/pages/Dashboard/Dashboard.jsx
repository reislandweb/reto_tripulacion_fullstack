import { useEffect, useMemo, useState } from "react";
// import { CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import companyService from "../../services/company.service";
import "./Dashboard.scss";

const companyFields = [
  ["razon_social", "Razón social"], ["dominio", "Dominio"], ["provincia", "Provincia"],
  ["sector", "Sector"], ["cnae", "CNAE"], ["forma_juridica", "Forma jurídica"],
  ["empleados", "Empleados"], ["facturacion_eur", "Facturación (€)"],
  ["fuente_facturacion", "Fuente de facturación"], ["crecimiento_ventas", "Crecimiento de ventas"],
  ["resultado_eur", "Resultado (€)"], ["origen", "Origen"], ["actualizado_en", "Actualizado en"],
];

// // Referencias geográficas provinciales aproximadas; la API solo proporciona provincia.
// const provinceCenters = {
//   Barcelona: [41.39, 2.17], Madrid: [40.42, -3.70], Valencia: [39.47, -0.38],
//   Sevilla: [37.39, -5.99], Murcia: [37.99, -1.13], Málaga: [36.72, -4.42],
//   Alicante: [38.35, -0.49], Zaragoza: [41.65, -0.88], Girona: [41.98, 2.82],
//   Tarragona: [41.12, 1.25], Cádiz: [36.53, -6.29], Granada: [37.18, -3.60],
//   Córdoba: [37.89, -4.78], Toledo: [39.86, -4.02], Valladolid: [41.65, -4.72],
//   Vizcaya: [43.26, -2.93], Bizkaia: [43.26, -2.93], Asturias: [43.36, -5.85],
//   Cantabria: [43.46, -3.81], Navarra: [42.82, -1.65], Guipúzcoa: [43.32, -1.98],
//   'Álava': [42.85, -2.67], Pontevedra: [42.43, -8.64], 'A Coruña': [43.36, -8.41],
//   Salamanca: [40.97, -5.66], Burgos: [42.34, -3.70], 'León': [42.60, -5.57],
//   Huelva: [37.26, -6.94], Almería: [36.84, -2.46], Badajoz: [38.88, -6.97],
//   Cáceres: [39.48, -6.37], Lleida: [41.62, 0.62], 'Castellón': [39.99, -0.05],
//   Cuenca: [40.07, -2.13], Guadalajara: [40.63, -3.16], Segovia: [40.95, -4.12],
//   Soria: [41.76, -2.47], Palencia: [42.01, -4.53], Zamora: [41.50, -5.75],
//   'Ávila': [40.66, -4.70], Huesca: [42.14, -0.41], Teruel: [40.34, -1.11],
//   Ourense: [42.34, -7.86], Lugo: [43.01, -7.56], 'Jaén': [37.77, -3.79],
//   'Santa Cruz de Tenerife': [28.46, -16.25], 'Las Palmas': [28.12, -15.43],
//   'Illes Balears': [39.57, 2.65], 'Islas Baleares': [39.57, 2.65],
// };

const labelFor = (key) => key.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const formatValue = (value, key) => {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") return value;
  if (["facturacion_eur", "resultado_eur"].includes(key)) return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
  if (key === "crecimiento_ventas") return `${new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 }).format(value)} %`;
  if (["actualizado_en", "escaneado_en", "calculado_en", "fecha"].includes(key) && /^\d{4}-\d{2}-\d{2}/.test(value)) return new Intl.DateTimeFormat("es-ES").format(new Date(`${value.slice(0, 10)}T12:00:00`));  // nosemgrep: ajinabraham.njsscan.dos.regex_dos.regex_dos -- regex anclada y lineal (revisado por ciber)
  return String(value);
};

function JsonValue({ value, field = "" }) {
  if (value === null || value === undefined || value === "") return <span className="hs-json-value__empty">—</span>;
  if (Array.isArray(value)) {
    if (!value.length) return <span className="hs-json-value__empty">Sin elementos</span>;
    return <div className="hs-json-value__array">{value.map((item, index) => <div className="hs-json-value__item" key={`${field}-${index}`}><JsonValue value={item} field={field} /></div>)}</div>;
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