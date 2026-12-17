// src/Dashboard/components/DashboardFiltersBar.jsx
// Origen: estado de filtros gestionado en Dashboard.jsx.
// Fin: barra de filtros encima del mapa y el listado (empleados, pack/producto Hotnets, entorno).

import {
  EMPLOYEE_RANGE_OPTIONS,
  HOTNETS_PACK_OPTIONS,
  ENVIRONMENT_FILTER_OPTIONS,
} from "../../../utils/dashboardDataMapper.js";

// Origen: props de filtros y manejadores de cambio.
// Fin: renderiza controles de filtrado y botón de limpieza si hay filtros activos.
export default function DashboardFiltersBar({
  employeeRange = "all",
  onEmployeeRangeChange,
  packOrProduct = "",
  onPackOrProductChange,
  environment = "",
  onEnvironmentChange,
  onResetFilters,
}) {
  const hasActiveFilters =
    employeeRange !== "all" || Boolean(packOrProduct) || Boolean(environment);

  return (
    <section
      className="hs-filters-bar"
      aria-label="Filtros comerciales de empresas"
    >
      {/* Origen: filtro por número de empleados */}
      <div className="hs-filters-bar__group">
        <label htmlFor="filter-empleados">Empleados</label>
        <select
          id="filter-empleados"
          value={employeeRange}
          onChange={(e) => onEmployeeRangeChange(e.target.value)}
        >
          {EMPLOYEE_RANGE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      {/* Fin filtro empleados */}

      {/* Origen: filtro por packs y productos de Hotnets */}
      <div className="hs-filters-bar__group">
        <label htmlFor="filter-pack">Pack / Producto Hotnets</label>
        <select
          id="filter-pack"
          value={packOrProduct}
          onChange={(e) => onPackOrProductChange(e.target.value)}
        >
          {HOTNETS_PACK_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      {/* Fin filtro pack / producto Hotnets */}

      {/* Origen: filtro por entorno tecnológico */}
      <div className="hs-filters-bar__group">
        <label htmlFor="filter-entorno">Entorno</label>
        <select
          id="filter-entorno"
          value={environment}
          onChange={(e) => onEnvironmentChange(e.target.value)}
        >
          {ENVIRONMENT_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      {/* Fin filtro entorno */}

      {/* Origen: botón para limpiar filtros activos */}
      {hasActiveFilters && (
        <div className="hs-filters-bar__actions">
          <button
            type="button"
            className="hs-btn-clear"
            onClick={onResetFilters}
          >
            Limpiar filtros
          </button>
        </div>
      )}
      {/* Fin botón limpiar filtros */}
    </section>
  );
}