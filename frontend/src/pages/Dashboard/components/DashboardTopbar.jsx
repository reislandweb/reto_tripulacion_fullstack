// Cabecera superior con título, estado del filtro y buscador por dominio
export default function DashboardTopbar({
  selectedProvince,
  domainQuery,
  onDomainChange,
}) {
  return (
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
          onChange={(e) => onDomainChange(e.target.value)}
          placeholder="Ej. empresa.es"
        />
      </label>
    </header>
  );
}