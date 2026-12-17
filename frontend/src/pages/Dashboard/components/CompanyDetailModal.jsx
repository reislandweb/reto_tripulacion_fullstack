// Hooks de React para consultar el detalle por dominio y mantener estado local del modal
import { useEffect, useState } from "react";
// Servicio de acceso a las rutas de Data del backend (incluye GET /data/empresas/:dominio)
import dataService from "../../../services/data.service.js";
import SalesStatusSelector from "./SalesStatusSelector.jsx";
import { formatHotnetsCode } from "../../../utils/dashboardDataMapper.js";

// Readable labels for the company fields (only these are shown)
const COMPANY_LABELS = {
  razon_social: "Razón social",
  dominio: "Dominio",
  provincia: "Provincia",
  sector: "Sector",
  cnae: "CNAE",
  forma_juridica: "Forma jurídica",
  empleados: "Empleados",
  facturacion_eur: "Facturación",
  fuente_facturacion: "Fuente de la facturación",
  crecimiento_ventas: "Crecimiento de ventas",
  resultado_eur: "Resultado",
  origen: "Origen",
  actualizado_en: "Actualizado",
};

// Fields shown as a percentage
const PERCENT_KEYS = ["crecimiento_ventas", "dmarc_pct", "prob_venta", "lead_score"];

// Turns a raw value into readable text
function formatValue(key, value) {
  if (value === null || value === undefined || value === "") return "—";
  if (Array.isArray(value)) return value.length ? value.join(", ") : "—";
  if (typeof value === "boolean") return value ? "Sí" : "No";
  if (key.endsWith("_eur")) {
    return Number(value).toLocaleString("es-ES", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    });
  }
  if (PERCENT_KEYS.includes(key)) return `${Number(value).toLocaleString("es-ES")} %`;
  if (key.endsWith("_en")) return new Date(value).toLocaleDateString("es-ES");
  if (typeof value === "number") return value.toLocaleString("es-ES");
  return String(value);
}

// Readable labels for the technical signals
const SIGNAL_LABELS = {
  escaneado_en: "Escaneado",
  proveedor_correo: "Proveedor de correo",
  pasarela: "Pasarela de seguridad",
  mx_principal: "MX principal",
  grupo_hornet: "MX de Hornetsecurity",
  grupo_hornet_spf: "Hornetsecurity en SPF",
  spf_existe: "SPF configurado",
  spf_estricto: "SPF estricto",
  spf_incluye_m365: "SPF incluye Microsoft 365",
  spf_incluye_google: "SPF incluye Google",
  spf_n_servicios: "Servicios en SPF",
  spf_servicios_seguridad: "Servicios de seguridad en SPF",
  dmarc_politica: "Política DMARC",
  dmarc_pct: "Cobertura DMARC",
  m365_verificado: "Microsoft 365 verificado",
  tenant_tipo: "Tipo de tenant",
  autodiscover: "Autodiscover",
  intune: "Intune",
  teams: "Teams",
  adfs: "ADFS",
  competidor_awareness: "Competidor en concienciación",
  competidor_dmarc: "Competidor en DMARC",
};

// Readable labels for the recommendation
const RECOMMENDATION_LABELS = {
  estado: "Estado",
  nba: "Siguiente producto a ofrecer",
  siguientes_productos: "Productos posteriores",
  plan_recomendado: "Plan recomendado",
  prob_venta: "Probabilidad de venta",
  lead_score: "Lead score",
  segmento: "Segmento",
  calculado_en: "Calculado",
};

// Readable names for the alert types
const ALERT_TYPE_LABELS = {
  sube_nota: "Sube la nota",
  paso_a_m365: "Pasa a Microsoft 365",
};

// Label/value grid reused by every section
function DataGrid({ labels, data }) {
  return (
    <dl className="hs-modal__grid">
      {Object.entries(labels).map(([key, label]) => (
        <div key={key}>
          <dt>{label}</dt>
          <dd>{formatValue(key, data[key])}</dd>
        </div>
      ))}
    </dl>
  );
}

// Modal con toda la información de la empresa y descarga de PDF
export default function CompanyDetailModal({
  company,
  onClose,
  onDownloadPdf,
}) {
  // Almacena { domain, data } para no tener que resetear detailData síncronamente en el efecto
  const [detailState, setDetailState] = useState({ domain: "", data: null });
  // Indica si se está consultando el endpoint de detalle por dominio
  const [loadingDetail, setLoadingDetail] = useState(false);

  const normalizedDomain = company?.dominio
    ? String(company.dominio).trim().toLowerCase()
    : "";

  // Al cambiar la empresa seleccionada, consulta su ficha completa en el backend
  useEffect(() => {
    if (!normalizedDomain) return;

    let isMounted = true;
    const encodedDomain = encodeURIComponent(normalizedDomain);

    async function fetchCompanyDetail() {
      setLoadingDetail(true);
      try {
        const res = await dataService.getDataEmpresasByDominio(encodedDomain);
        if (!isMounted) return;
        setDetailState({
          domain: normalizedDomain,
          data: res && typeof res === "object" ? res : null,
        });
      } catch {
        // Si el endpoint aún no responde o falla, conservamos los datos base de la tarjeta
        if (isMounted) {
          setDetailState({ domain: normalizedDomain, data: null });
        }
      } finally {
        if (isMounted) {
          setLoadingDetail(false);
        }
      }
    }

    fetchCompanyDetail();

    return () => {
      isMounted = false;
    };
  }, [normalizedDomain]);

  // Si no hay empresa seleccionada, no renderiza nada
  if (!company) return null;

  // Solo usamos detailData si pertenece exactamente al dominio de la empresa actual
  const detailData =
    detailState.domain === normalizedDomain ? detailState.data : null;

  // Combinamos los datos base de la empresa con los devueltos por /empresas/:dominio si existen
  const mergedCompany = {
    ...company,
    ...(detailData?.empresa && typeof detailData.empresa === "object"
      ? detailData.empresa
      : {}),
  };

  // Campos extra devueltos por el endpoint de detalle según la guía de Data
  const extraSections = {
    ...(detailData?.senales != null ? { senales: detailData.senales } : {}),
    ...(Array.isArray(detailData?.puntuaciones)
      ? { puntuaciones: detailData.puntuaciones }
      : {}),
    ...(detailData?.recomendacion != null
      ? { recomendacion: detailData.recomendacion }
      : {}),
    ...(Array.isArray(detailData?.avisos) ? { avisos: detailData.avisos } : {}),
  };

  // Recommendation with product codes translated; probability taken from the card so both match
  const rec = detailData?.recomendacion;
  const recommendation = rec
    ? {
        ...rec,
        nba: rec.nba ? formatHotnetsCode(rec.nba) : null,
        plan_recomendado: rec.plan_recomendado ? formatHotnetsCode(rec.plan_recomendado) : null,
        siguientes_productos: (rec.siguientes_productos || []).map(formatHotnetsCode),
        prob_venta: company._saleProbability,
      }
    : null;

  return (
    <div
      className="hs-modal-backdrop"
      onMouseDown={(e) => {
        // Cierra el modal solo si se pulsa sobre el fondo oscuro, no dentro de la caja
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="hs-modal" role="dialog" aria-modal="true">
        <header className="hs-modal__header">
          <div>
            <h2>{mergedCompany.razon_social || mergedCompany.dominio}</h2>
            <p>
              {mergedCompany.dominio || "Sin dominio"} ·{" "}
              {mergedCompany._priority} ({mergedCompany._score}/100)
              {loadingDetail ? " · Actualizando ficha..." : ""}
            </p>
          </div>
          <div className="hs-modal__header-actions">
            {/* Genera e imprime/guarda como PDF la ficha completa */}
            <button
              type="button"
              className="hs-btn-pdf"
              onClick={() =>
                onDownloadPdf({
                  ...mergedCompany,
                  ...extraSections,
                })
              }
            >
              Descargar PDF
            </button>
            {/* Cierra el modal */}
            <button
              type="button"
              className="hs-btn-close"
              onClick={onClose}
              aria-label="Cerrar"
            >
              ×
            </button>
          </div>
        </header>

        {/* Ficha formateada: estado comercial, empresa, señales, puntuaciones, recomendación y avisos */}
        <div className="hs-modal__body">
          {/* Estado comercial de la empresa (F-07) */}
          {normalizedDomain && (
            <SalesStatusSelector key={normalizedDomain} domain={normalizedDomain} />
          )}

          <section className="hs-modal__section">
            <h3>Datos de la empresa</h3>
            <DataGrid labels={COMPANY_LABELS} data={mergedCompany} />
          </section>

          {detailData?.senales && (
            <section className="hs-modal__section">
              <h3>Señales técnicas</h3>
              <DataGrid labels={SIGNAL_LABELS} data={detailData.senales} />
            </section>
          )}

          {detailData?.puntuaciones?.length > 0 && (
            <section className="hs-modal__section">
              <h3>Puntuaciones por producto</h3>
              <ul className="hs-modal__scores">
                {detailData.puntuaciones.map((score) => (
                  <li key={`${score.producto}-${score.calculado_en}`} className="hs-modal__score">
                    <div className="hs-modal__score-head">
                      <strong>{formatHotnetsCode(score.producto)}</strong>
                      <span>Nota {score.nota}</span>
                    </div>
                    {score.motivos?.length > 0 && (
                      <ul className="hs-modal__reasons">
                        {score.motivos.map((motivo) => (
                          <li key={motivo}>{motivo}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {recommendation && (
            <section className="hs-modal__section">
              <h3>Recomendación</h3>
              <DataGrid labels={RECOMMENDATION_LABELS} data={recommendation} />
            </section>
          )}

          {detailData?.avisos?.length > 0 && (
            <section className="hs-modal__section">
              <h3>Avisos</h3>
              <ul className="hs-modal__alerts">
                {detailData.avisos.map((alert) => (
                  <li key={alert.id} className="hs-modal__alert">
                    <div className="hs-modal__alert-head">
                      <strong>{ALERT_TYPE_LABELS[alert.tipo] || alert.tipo}</strong>
                      <span>{formatValue("fecha_en", alert.fecha)}</span>
                    </div>
                    {alert.detalle && <p>{alert.detalle}</p>}
                    {alert.nota_antes != null && alert.nota_despues != null && (
                      <span className="hs-modal__alert-change">
                        Nota {alert.nota_antes} → {alert.nota_despues}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}