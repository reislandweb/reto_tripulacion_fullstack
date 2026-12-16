// Subtarjeta individual de empresa con sus datos principales y acceso al detalle
export default function CompanyCard({ company, onSelectCompany }) {
  return (
    <article className="hs-company-card">
      {/* Encabezado de la subtarjeta: nombre y prioridad */}
      <div className="hs-company-card__top">
        <h3>{company.razon_social || "Sin razón social"}</h3>
        <span className="hs-badge">
          {company._priority} ({company._score})
        </span>
      </div>

      {/* Campos principales solicitados para el comercial */}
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
          <dt>Sector</dt>
          <dd>{company.sector || "—"}</dd>
        </div>
        <div>
          <dt>Empleados</dt>
          <dd>{company.empleados ?? "—"}</dd>
        </div>
        <div>
          <dt>Entorno</dt>
          <dd>{company._environment}</dd>
        </div>
      </dl>

      {/* Botón "+ info" para abrir el detalle completo */}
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