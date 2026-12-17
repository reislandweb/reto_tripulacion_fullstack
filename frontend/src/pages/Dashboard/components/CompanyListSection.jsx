// Componente hijo que pinta cada subtarjeta de empresa
import CompanyCard from "./CompanyCard.jsx";

// Mitad derecha: listado global o filtrado por provincia con sus estados
export default function CompanyListSection({
  visibleCompanies,
  selectedProvince,
  loading,
  loadingMore,
  hasMore,
  canLoadMore,
  onLoadMore,
  loadError,
  onSelectCompany,
}) {
  return (
    <section className="hs-col-right" aria-label="Listado de empresas">
      <div className="hs-list-header">
        <h2>
          {selectedProvince
            ? `Empresas en ${selectedProvince}`
            : "Listado global de empresas"}
        </h2>
      </div>

      {/* Estados de carga, error o sin resultados */}
      {loading && (
        <div className="hs-cards-grid__loading" role="status" aria-live="polite">
          <span className="hs-cards-grid__spinner" aria-hidden="true" />
          <span>Cargando empresas…</span>
        </div>
      )}
      {loadError && (
        <p className="hs-feedback hs-feedback--error" role="alert">
          No se pudieron cargar las empresas.
        </p>
      )}
      {!loading && !loadingMore && !loadError && visibleCompanies.length === 0 && (
        <p className="hs-feedback">
          {hasMore
            ? "No hay empresas coincidentes en los lotes cargados. Puedes buscar en el siguiente lote."
            : "No hay empresas que coincidan con el filtro actual."}
        </p>
      )}

      {/* Listado de subtarjetas de empresas */}
      <div className="hs-cards-grid">
       {visibleCompanies.map((company, idx) => (
      <CompanyCard
        key={company.id || company.dominio || `card-${idx}`}
        company={company}
        onSelectCompany={onSelectCompany}
      />
    ))}
        {loadingMore && (
          <div className="hs-cards-grid__loading" role="status" aria-live="polite">
            <span className="hs-cards-grid__spinner" aria-hidden="true" />
            <span>Buscando empresas…</span>
          </div>
        )}
        {canLoadMore && (
          <button
            className="hs-cards-grid__load-more"
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
          >
            Cargar más empresas
          </button>
        )}
      </div>
    </section>
  );
}
