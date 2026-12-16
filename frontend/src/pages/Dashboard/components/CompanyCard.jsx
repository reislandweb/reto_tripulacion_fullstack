// src/Dashboard/components/CompanyCard.jsx
// Origen: objeto de empresa normalizado en dashboardDataMapper.js.
// Fin: renderiza cada tarjeta con los 6 campos solicitados (Dominio, Provincia, Empleados,
//      Entorno, Pack recomendado y Estado), probabilidad de venta y resaltado morado para alto lead_score.

import { getEmployeeCount } from "../../../utils/companyScoring.js";

// Origen: segmento comercial ("alta", "media", "baja").
// Fin: etiqueta legible para la probabilidad de venta en el badge superior.
function formatSegmentBadge(segmento, probability) {
  const prefix =
    segmento === "alta"
      ? "Prob. Alta"
      : segmento === "media"
        ? "Prob. Media"
        : segmento === "baja"
          ? "Prob. Baja"
          : "Probabilidad";

  return `${prefix} (${probability ?? 0}%)`;
}

// Origen: props { company, onSelectCompany }.
// Fin: subtarjeta individual de empresa dentro del listado.
export default function CompanyCard({ company, onSelectCompany }) {
  // Origen: número de empleados normalizado.
  // Fin: valor numérico seguro para mostrar y formatear.
  const employeeCount = getEmployeeCount(company);

  // Origen: indicador de lead_score alto (>= 95).
  // Fin: aplica el estilo morado a los clientes de mayor potencial.
  const isHighLead = Boolean(company._isHighPotentialLead);

  return (
    <article
      className={`hs-company-card ${isHighLead ? "hs-company-card--high-lead" : ""}`}
    >
      {/* Origen: cabecera de tarjeta con nombre, probabilidad de venta y lead score */}
      <div className="hs-company-card__top">
        <h3>{company.razon_social || company.dominio || "Sin razón social"}</h3>

        <div className="hs-company-card__badges">
          <span
            className={`hs-badge hs-badge--${company._segmento || "media"}`}
          >
            {formatSegmentBadge(company._segmento, company._saleProbability)}
          </span>

          {typeof company._leadScore === "number" && (
            <span
              className={`hs-badge ${isHighLead ? "hs-badge--lead-purple" : "hs-badge--lead-neutral"}`}
            >
              Lead {company._leadScore}%
            </span>
          )}
        </div>
      </div>
      {/* Fin cabecera de tarjeta */}

      {/* Origen: los 6 campos exactos requeridos en cada tarjeta */}
      <dl className="hs-company-card__data">
        {/* 1. Dominio */}
        <div>
          <dt>Dominio</dt>
          <dd>{company.dominio || "—"}</dd>
        </div>

        {/* 2. Provincia */}
        <div>
          <dt>Provincia</dt>
          <dd>{company.provincia || "—"}</dd>
        </div>

        {/* 3. Empleados */}
        <div>
          <dt>Empleados</dt>
          <dd>
            {employeeCount > 0 ? employeeCount.toLocaleString("es-ES") : "—"}
          </dd>
        </div>

        {/* 4. Entorno (Windows, Mac, Microsoft 365, etc.) */}
        <div>
          <dt>Entorno</dt>
          <dd>{company._entorno || "No especificado"}</dd>
        </div>

        {/* 5. Pack recomendado */}
        <div>
          <dt>Pack recomendado</dt>
          <dd>{company._packLabel || "Sin pack asignado"}</dd>
        </div>

        {/* 6. Estado (procedente de recomendacion.estado en /potenciales) */}
        <div>
          <dt>Estado</dt>
          <dd>{company._estado || "—"}</dd>
        </div>
      </dl>
      {/* Fin de los 6 campos de la tarjeta */}

      {/* Origen: botón para abrir el modal con detalle completo y PDF */}
      {/* Fin: pie de acciones de la tarjeta */}
      <div className="hs-company-card__actions">
        <button
          type="button"
          className="hs-btn-primary"
          onClick={() => onSelectCompany(company)}
        >
          + info
        </button>
      </div>
    </article>
  );
}