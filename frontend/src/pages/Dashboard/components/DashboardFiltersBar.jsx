// src/Dashboard/components/DashboardFiltersBar.jsx
// Origen: estado de filtros (empleados, pack/producto Hotnets, entorno) gestionado en Dashboard.jsx.
// Fin: renderiza la barra horizontal de filtros encima del mapa y el listado.

import {
  EMPLOYEE_RANGE_OPTIONS,
  HOTNETS_PACK_OPTIONS,
  ENVIRONMENT_FILTER_OPTIONS,
} from "../../../utils/dashboardDataMapper.js";

// Origen: props { employeeRange, onEmployeeRangeChange, packOrProduct, onPackOrProductChange, environment, onEnvironmentChange, onResetFilters }.
// Fin: componente de barra de filtros para el dashboard comercial.
export default function DashboardFiltersBar({
  employeeRange = "all",
  onEmployeeRangeChange,
  packOrProduct = "",
  onPackOrProductChange,
  environment = "",
  onEnvironmentChange,
  onResetFilters,
}) {
  // Origen: comprueba si algún filtro está activo distinto del valor por defecto.
  // Fin: habilita el botón de limpiar filtros.
  const hasActiveFilters =
    employeeRange !== "all" || Boolean(packOrProduct) || Boolean(environment);

  return (
    <section
      className="hs-filters-bar"
      aria-label="Filtros comerciales de empresas"
    >
      {/* Origen: filtro 1 por rango de empleados */}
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
      {/* Fin filtro 1: empleados */}

      {/* Origen: filtro 2 por packs y productos de Hotnets */}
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
      {/* Fin filtro 2: pack / producto Hotnets */}

      {/* Origen: filtro 3 por entorno (Windows, Mac, Microsoft 365) */}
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
      {/* Fin filtro 3: entorno */}

      {/* Origen: botón para restablecer todos los filtros */}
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