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
  if (typeof value === "object") {
    return <dl className="hs-json-value__object">{Object.entries(value).map(([key, child]) => (
      <div className="hs-json-value__row" key={key}><dt>{labelFor(key)}</dt><dd><JsonValue value={child} field={key} /></dd></div>
    ))}</dl>;
  }
  return <span>{formatValue(value, field)}</span>;
}

// function CompanyMap({ companies }) {
//   const mapped = Object.entries(companies.reduce((byProvince, company) => {
//     const center = provinceCenters[company.provincia];
//     if (!center) return byProvince;
//     byProvince[company.provincia] ||= { center, companies: [] };
//     byProvince[company.provincia].companies.push(company);
//     return byProvince;
//   }, {}));
//   return (
//     <section className="hs-company-map" aria-labelledby="company-map-title">
//       <div className="hs-company-map__heading">
//         <div><p className="hs-company-map__eyebrow">Distribución</p><h2 id="company-map-title">Mapa de empresas</h2></div>
//       <span>{mapped.reduce((total, [, province]) => total + province.companies.length, 0)} empresas ubicadas por provincia</span>
//       </div>
//       <div className="hs-company-map__canvas">
//         <MapContainer center={[37.2, -7.5]} zoom={5} scrollWheelZoom={false} aria-label="Mapa de empresas por provincia">
//           <TileLayer
//             attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
//             url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//           />
//           {mapped.map(([provinceName, province]) => (
//             <CircleMarker key={provinceName} center={province.center} radius={Math.min(8 + province.companies.length, 16)}>
//               <Popup><strong>{provinceName}</strong><br />{province.companies.map((item) => item.razon_social || item.dominio).join(", ")}<br />Referencia provincial aproximada</Popup>
//             </CircleMarker>
//           ))}
//         </MapContainer>
//         <p className="hs-company-map__note">Las ubicaciones representan la provincia indicada en los datos, no la dirección exacta de cada empresa.</p>
//       </div>
//     </section>
//   );
// }

export default function Dashboard() {
  const [company, setCompany] = useState({ companies: [] });
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    companyService.getCompaniesList()
      .then((response) => setCompany(response))
      .catch(() => setLoadError(true));
  }, []);

  const companies = useMemo(() => company.companies || [], [company.companies]);

  return (
    <div className="hs-dashboard">
      <div className="hs-dashboard__ambient" aria-hidden="true"><i /><i /><i /><span /></div>
      <div className="hs-dashboard__content">
        <header className="hs-dashboard__intro">
          <label className="hs-company-search">
            <span aria-hidden="true">⌕</span><span className="hs-company-search__label">Buscar empresas</span>
            <input type="search" placeholder="Buscar por nombre o dominio" aria-label="Buscar empresas (próximamente)" disabled />
          </label>
        </header>

        <section className="hs-company-list" aria-labelledby="company-list-title">
          <div className="hs-company-list__heading"><h2 id="company-list-title">Listado de empresas</h2><span>{companies.length} empresas</span></div>
          {loadError ? <p className="hs-company-list__message" role="alert">No se pudieron cargar las empresas.</p> : (
            <div className="hs-company-list__scroll" tabIndex="0" aria-label="Tabla desplazable de empresas">
              <table>
                <thead><tr>{companyFields.map(([key, label]) => <th key={key} scope="col">{label}</th>)}</tr></thead>
                <tbody>{companies.map((item) => (
                  <tr key={item.dominio} onClick={() => setSelectedCompany(item)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedCompany(item); } }} tabIndex="0" aria-label={`Ver detalles de ${item.razon_social || item.dominio}`}>
                    {companyFields.map(([key]) => <td key={key}>{formatValue(item[key], key)}</td>)}
                  </tr>
                ))}</tbody>
              </table>
              {companies.length === 0 && !loadError && <p className="hs-company-list__message">No hay empresas disponibles.</p>}
            </div>
          )}
        </section>

        {/* <CompanyMap companies={companies} /> */}
      </div>

      {selectedCompany && (
        <div className="hs-company-modal" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedCompany(null); }}>
          <section className="hs-company-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="company-modal-title">
            <header><div><p className="hs-dashboard__eyebrow">Detalle de empresa</p><h2 id="company-modal-title">{selectedCompany.razon_social || selectedCompany.dominio}</h2></div><button type="button" onClick={() => setSelectedCompany(null)} aria-label="Cerrar detalle">×</button></header>
            <div className="hs-company-modal__body">
              <section className="hs-company-modal__section"><h3>Datos de empresa</h3><dl className="hs-company-modal__fields">
                {companyFields.map(([key, label]) => <div className="hs-company-modal__field" key={key}><dt>{label}</dt><dd>{formatValue(selectedCompany[key], key)}</dd></div>)}
              </dl></section>
              <section className="hs-company-modal__section"><h3>Datos relacionados</h3><div className="hs-company-modal__related">
                {Object.entries(selectedCompany).filter(([key]) => !companyFields.some(([companyKey]) => companyKey === key)).map(([key, value]) => (
                  <article className="hs-company-modal__related-card" key={key}><h4>{labelFor(key)}</h4><JsonValue value={value} field={key} /></article>
                ))}
              </div></section>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
