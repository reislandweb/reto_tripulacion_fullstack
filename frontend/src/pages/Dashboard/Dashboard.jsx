// src/Dashboard/Dashboard.jsx
// ============================================================================
// PROPÓSITO: Componente principal del Dashboard comercial.
//            Coordina los estados de filtros y modal, obtiene datos remotos a
//            través de `useDashboardData` y pasa props a los subcomponentes UI.
// CONECTA CON:
//   - ./hooks/useDashboardData.js (GET iniciales, fusión, _entorno y detalle)
//   - ../../utils/dashboardDataMapper.js (estadísticas del mapa y filtros)
//   - ../../utils/companyPdf.js (descarga de informe PDF de empresa)
//   - ./components/DashboardTopbar.jsx
//   - ./components/DashboardFiltersBar.jsx
//   - ./components/DashboardHeatmap.jsx
//   - ./components/CompanyListSection.jsx
//   - ./components/CompanyDetailModal.jsx
// ============================================================================

import { useEffect, useMemo, useState } from "react";
// Hook propio que encapsula las llamadas GET y la gestión de empresas/mapa
import { useDashboardData } from "./hooks/useDashboardData.js";
// Funciones puras para calcular métricas del mapa y filtrar/ordenar tarjetas
import {
  buildHeatmapStatsByNotaMedia,
  filterAndSortCompanies,
} from "../../utils/dashboardDataMapper.js";
// Utilidad para generar y descargar el PDF desde el modal de detalle
import { downloadCompanyPdf } from "../../utils/companyPdf.js";
// Subcomponentes visuales del Dashboard
import DashboardTopbar from "./components/DashboardTopbar.jsx";
import DashboardFiltersBar from "./components/DashboardFiltersBar.jsx";
import DashboardHeatmap from "./components/DashboardHeatmap.jsx";
import CompanyListSection from "./components/CompanyListSection.jsx";
import CompanyDetailModal from "./components/CompanyDetailModal.jsx";
// Estilos específicos del Dashboard
import "./Dashboard.scss";

export default function Dashboard() {
  // --------------------------------------------------------------------------
  // 1. ESTADOS DE FILTROS Y SELECCIÓN DE UI
  // --------------------------------------------------------------------------
  const [selectedProvince, setSelectedProvince] = useState(""); // Provincia elegida en el mapa
  const [domainQuery, setDomainQuery] = useState("");           // Texto de búsqueda por dominio
  const [selectedCompany, setSelectedCompany] = useState(null); // Empresa abierta en el modal
  const [employeeRange, setEmployeeRange] = useState("all");    // Tramo de empleados seleccionado
  const [packOrProduct, setPackOrProduct] = useState("");       // Pack/producto filtrado
  const [environment, setEnvironment] = useState("");           // Entorno filtrado (M365, Google...)
  const [displayLimit, setDisplayLimit] = useState(50);

  // --------------------------------------------------------------------------
  // 2. CONEXIÓN CON HOOK DE DATOS (`./hooks/useDashboardData.js`)
  // Recibe `packOrProduct` (para filtrar el mapa de calor si aplica) y trae:
  //   - `companies`: listado unificado con `_entorno` enriquecido por dominio
  //   - `heatmapRows`: datos crudos de provincias para el mapa
  //   - `loading` / `loadError`: estado de carga y error de red
  //   - `enrichCompanyDetail`: consulta GET /data/empresas/:dominio al abrir detalle
  // --------------------------------------------------------------------------
  const {
    companies,
    heatmapRows,
    loading,
    loadingMore,
    hasMore,
    loadNextPage,
    loadError,
    enrichCompanyDetail,
  } = useDashboardData(packOrProduct, selectedProvince);

  // --------------------------------------------------------------------------
  // 3. DATOS CALCULADOS (MEMORIZADOS CON useMemo)
  // --------------------------------------------------------------------------

  // Conecta `heatmapRows` (GET /data/mapa-calor) con `buildHeatmapStatsByNotaMedia`
  // para entregar a `DashboardHeatmap` las estadísticas por provincia.
  const provinceStats = useMemo(
    () => buildHeatmapStatsByNotaMedia(heatmapRows),
    [heatmapRows]
  );

  // Conecta `companies` + estados de filtro con `filterAndSortCompanies` para
  // entregar a `CompanyListSection` únicamente las tarjetas visibles y ordenadas.
  const filteredCompanies = useMemo(
    () =>
      filterAndSortCompanies(companies, {
        province: selectedProvince,
        domainQuery,
        employeeRange,
        packOrProduct,
        environment,
      }),
    [
      companies,
      selectedProvince,
      domainQuery,
      employeeRange,
      packOrProduct,
      environment,
    ]
  );

  const visibleCompanies = filteredCompanies.slice(0, displayLimit);
  const canLoadMore = !loading && !loadingMore &&
    (filteredCompanies.length > displayLimit || hasMore);

  useEffect(() => {
    setDisplayLimit(50);
  }, [selectedProvince]);

  useEffect(() => {
    if (selectedProvince && !loading && !loadingMore && hasMore && filteredCompanies.length <= displayLimit) {
      loadNextPage();
    }
  }, [displayLimit, filteredCompanies.length, hasMore, loadNextPage, loading, loadingMore, selectedProvince]);

  function handleLoadMore() {
    setDisplayLimit((current) => current + 50);
    if (!selectedProvince) loadNextPage();
  }

  // --------------------------------------------------------------------------
  // 4. HANDLERS DE INTERACCIÓN
  // --------------------------------------------------------------------------

  // Se ejecuta al pulsar "+ info" en una tarjeta (vía prop `onSelectCompany` en
  // `CompanyListSection` -> `CompanyCard`). Abre el modal con la empresa actual
  // y pide el detalle por dominio para actualizar tanto el listado como el modal.
  async function handleSelectCompany(company) {
    setSelectedCompany(company);

    try {
      const enrichedCompany = await enrichCompanyDetail(company);
      if (!enrichedCompany) return;

      setSelectedCompany((current) => {
        if (!current) return current;
        const currentKey = String(current.dominio || current.id || "")
          .trim()
          .toLowerCase();
        const targetKey = String(company.dominio || company.id || "")
          .trim()
          .toLowerCase();
        return currentKey === targetKey ? enrichedCompany : current;
      });
    } catch (error) {
      console.error("Error al cargar el detalle de la empresa:", error);
    }
  }

  // Se ejecuta al pulsar el botón de limpiar filtros en `DashboardFiltersBar`
  // (vía prop `onResetFilters`). Restablece todos los filtros a su valor inicial.
  function handleResetFilters() {
    setEmployeeRange("all");
    setPackOrProduct("");
    setEnvironment("");
    setSelectedProvince("");
    setDomainQuery("");
  }

  // --------------------------------------------------------------------------
  // 5. RENDERIZADO Y CONEXIÓN DE PROPS CON COMPONENTES HIJOS
  // --------------------------------------------------------------------------
  return (
    <div className="hs-dashboard">
      {/* Conecta con DashboardTopbar: recibe provincia/búsqueda y actualiza `domainQuery` */}
      <DashboardTopbar
        selectedProvince={selectedProvince}
        domainQuery={domainQuery}
        onDomainChange={setDomainQuery}
      />

      {/* Conecta con DashboardFiltersBar: enlaza los filtros y el reset de filtros */}
      <DashboardFiltersBar
        employeeRange={employeeRange}
        onEmployeeRangeChange={setEmployeeRange}
        packOrProduct={packOrProduct}
        onPackOrProductChange={setPackOrProduct}
        environment={environment}
        onEnvironmentChange={setEnvironment}
        onResetFilters={handleResetFilters}
      />

      <main className="hs-dashboard__split">
        <section className="hs-col-left" aria-label="Mapa de España">
          {/* Conecta con DashboardHeatmap: pasa `provinceStats` y sincroniza `selectedProvince` */}
          <DashboardHeatmap
            provinceStats={provinceStats}
            selectedProvince={selectedProvince}
            onSelectProvince={setSelectedProvince}
          />
        </section>

        {/* Conecta con CompanyListSection: pasa tarjetas filtradas, estados de carga y handler de "+ info" */}
        <CompanyListSection
          visibleCompanies={visibleCompanies}
          selectedProvince={selectedProvince}
          loading={loading}
          loadingMore={loadingMore}
          hasMore={hasMore}
          canLoadMore={canLoadMore}
          onLoadMore={handleLoadMore}
          loadError={loadError}
          onSelectCompany={handleSelectCompany}
        />
      </main>

      {/* Conecta con CompanyDetailModal: muestra empresa seleccionada, cierra modal y descarga PDF */}
      <CompanyDetailModal
        company={selectedCompany}
        onClose={() => setSelectedCompany(null)}
        onDownloadPdf={(company) =>
          downloadCompanyPdf(
            company,
            company._entorno,
            company._saleProbability,
            company._segmento
          )
        }
      />
    </div>
  );
}
