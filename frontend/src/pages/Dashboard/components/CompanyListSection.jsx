// Componente hijo que pinta cada subtarjeta de empresa
import CompanyCard from "./CompanyCard.jsx";

// Mitad derecha: listado global o filtrado por provincia con sus estados
export default function CompanyListSection({
  visibleCompanies,
  selectedProvince,
  loading,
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
          <CompanyCard
            key={item._id}
            company={item}
            onSelectCompany={onSelectCompany}
          />
        ))}
      </div>
    </section>
  );
}