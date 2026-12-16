// Modal con toda la información de la empresa y descarga de PDF
export default function CompanyDetailModal({
  company,
  onClose,
  onDownloadPdf,
}) {
  // Si no hay empresa seleccionada, no renderiza nada
  if (!company) return null;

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
            <h2>{company.razon_social || company.dominio}</h2>
            <p>
              {company.dominio || "Sin dominio"} ·{" "}
              {company._priority} ({company._score}/100)
            </p>
          </div>
          <div className="hs-modal__header-actions">
            {/* Genera e imprime/guarda como PDF la ficha completa */}
            <button
              type="button"
              className="hs-btn-pdf"
              onClick={() => onDownloadPdf(company)}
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

        {/* Muestra todas las propiedades del objeto excluyendo las auxiliares con "_" */}
        <div className="hs-modal__body">
          {Object.entries(company)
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
  );
}