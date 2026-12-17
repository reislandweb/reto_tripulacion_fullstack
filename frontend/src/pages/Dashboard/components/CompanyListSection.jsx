// Componente hijo que pinta cada subtarjeta de empresa
import CompanyCard from "./CompanyCard.jsx";
import { useEffect, useRef } from "react";

// Mitad derecha: listado global o filtrado por provincia con sus estados
export default function CompanyListSection({
  visibleCompanies,
  selectedProvince,
  loading,
  loadingMore,
  hasMore,
  onLoadMore,
  loadError,
  onSelectCompany,
}) {
  const gridRef = useRef(null);
  const sentinelRef = useRef(null);

  useEffect(() => {
    const root = gridRef.current;
    const sentinel = sentinelRef.current;
    if (!root || !sentinel || !hasMore || loading || loadingMore || selectedProvince) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onLoadMore();
    }, { root, rootMargin: "160px" });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, onLoadMore]);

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
      {loading && <p className="hs-feedback">Cargando empresas...</p>}
      {loadError && (
        <p className="hs-feedback hs-feedback--error" role="alert">
          No se pudieron cargar las empresas.
        </p>
      )}
      {!loading && !loadError && visibleCompanies.length === 0 && (
        <p className="hs-feedback">
          {hasMore
            ? "No hay empresas coincidentes en los lotes cargados. Puedes buscar en el siguiente lote."
            : "No hay empresas que coincidan con el filtro actual."}
        </p>
      )}

      {/* Listado de subtarjetas de empresas */}
      <div className="hs-cards-grid" ref={gridRef}>
       {visibleCompanies.map((company, idx) => (
      <CompanyCard
        key={company.id || company.dominio || `card-${idx}`}
        company={company}
        onSelectCompany={onSelectCompany}
      />
    ))}
        {hasMore && <div className="hs-cards-grid__sentinel" ref={sentinelRef} aria-hidden="true" />}
        {loadingMore && <p className="hs-cards-grid__loading">Cargando más empresas…</p>}
        {selectedProvince && hasMore && (
          <button
            className="hs-cards-grid__load-more"
            type="button"
            onClick={onLoadMore}
            disabled={loadingMore}
          >
            {loadingMore ? "Cargando…" : "Buscar en el siguiente lote"}
          </button>
        )}
      </div>
    </section>
  );
}
