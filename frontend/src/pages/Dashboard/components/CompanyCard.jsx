// src/Dashboard/components/CompanyCard.jsx
// Origen: empresa normalizada en dashboardDataMapper.js.
// Fin: muestra los 6 datos de la empresa, porcentaje redondo (0-100) con color acorde al tramo
//      del mapa y resaltado morado para leads con lead_score >= 95.

import { getEmployeeCount } from "../../../utils/companyScoring.js";

// Origen: porcentaje redondo de 0 a 100.
// Fin: devuelve etiqueta y clase de color estrictamente acordes al porcentaje visible (0-100).
function getProbabilityStyleData(probability = 0) {
  const safePct = Math.max(0, Math.min(100, Math.round(probability)));

  if (safePct >= 80) {
    return {
      label: `Prob. Alta (${safePct}%)`,
      colorClass: "hs-badge--tier-high",
    };
  }

  if (safePct >= 50) {
    return {
      label: `Prob. Media (${safePct}%)`,
      colorClass: "hs-badge--tier-mid",
    };
  }

  return {
    label: `Prob. Baja (${safePct}%)`,
    colorClass: "hs-badge--tier-low",
  };
}

// Origen: props { company, onSelectCompany }.
// Fin: tarjeta individual dentro del listado de empresas.
export default function CompanyCard({ company, onSelectCompany }) {
  const employeeCount = getEmployeeCount(company);
  const isHighLead = Boolean(company._isHighPotentialLead);
  const probBadge = getProbabilityStyleData(company._saleProbability ?? 0);
  return (
    <article
      className={`hs-company-card ${isHighLead ? "hs-company-card--high-lead" : ""}`}
    >
      {/* Origen: cabecera con razón social/dominio, probabilidad y lead score */}
      <div className="hs-company-card__top">
        <h3>{company.razon_social || company.dominio || "Sin razón social"}</h3>

        <div className="hs-company-card__badges">
          <span className={`hs-badge ${probBadge.colorClass}`}>
            {probBadge.label}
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
      {/* Fin cabecera */}

      {/* Origen: los 6 campos requeridos en la tarjeta */}
      <dl className="hs-company-card__data">
        <div>
          <dt>Dominio</dt>
          <dd>{company.dominio || "—"}</dd>
        </div>
        <div>
          <dt>Provincia</dt>
          <dd>{company.provincia || "—"}</dd>
        </div>
        <div>
          <dt>Empleados</dt>
          <dd>
            {employeeCount > 0 ? employeeCount.toLocaleString("es-ES") : "—"}
          </dd>
        </div>
        <div>
          <dt>Entorno</dt>
          <dd>{company._entorno || "No especificado"}</dd>
        
        </div>
        <div>
          <dt>Pack recomendado</dt>
          <dd>{company._packLabel || "Sin pack asignado"}</dd>
        </div>
        <div>
          <dt>Estado</dt>
          <dd>{company._estado || "—"}</dd>
        </div>
      </dl>
      {/* Fin 6 campos */}

      {/* Origen: botón para abrir modal de detalle */}
      <div className="hs-company-card__actions">
        <button
          type="button"
          className="hs-btn-primary"
          onClick={() => onSelectCompany(company)}
        >
          + info
        </button>
      </div>
      {/* Fin botón */}
    </article>
  );
}