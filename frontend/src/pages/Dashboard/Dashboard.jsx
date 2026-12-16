// src/Dashboard/Dashboard.jsx
// Origen: /api/v1/potenciales, /api/v1/empresas, /api/v1/mapa-calor y mocks de respaldo.
// Fin: orquesta el estado global, carga todas las empresas de la provincia seleccionada,
//      aplica los filtros superiores y entrega el listado ordenado a CompanyListSection.

import { useEffect, useMemo, useState } from "react";
import { MOCK_COMPANIES_ALL_PROVINCES } from "../../data/mockCompaniesAllProvinces.js";
import dataService from "../../services/data.service.js";
import {
  normalizeCompanyRecord,
  buildHeatmapStatsByNotaMedia,
  filterAndSortCompanies,
} from "../../utils/dashboardDataMapper.js";
import { downloadCompanyPdf } from "../../utils/companyPdf.js";
import DashboardTopbar from "./components/DashboardTopbar.jsx";
import DashboardFiltersBar from "./components/DashboardFiltersBar.jsx";
import DashboardHeatmap from "./components/DashboardHeatmap.jsx";
import CompanyListSection from "./components/CompanyListSection.jsx";
import CompanyDetailModal from "./components/CompanyDetailModal.jsx";
import "./Dashboard.scss";

// Origen: respuesta cruda de /potenciales o /empresas.
// Fin: extrae array de registros y lo normaliza.
function extractNormalizedList(response) {
  const rawList = Array.isArray(response?.datos)
    ? response.datos
    : Array.isArray(response)
      ? response
      : [];

  return rawList
    .map((item, index) => normalizeCompanyRecord(item, index))
    .filter(Boolean);
}

// Origen: componente raíz del módulo Dashboard.
// Fin: coordina mapa de calor, filtros, listado global/provincial y modal de detalle.
export default function Dashboard() {
  // Origen: estados principales de datos y selección.
  // Fin: almacenan empresas, mapa de calor, provincia activa y búsqueda por dominio.
  const [companies, setCompanies] = useState(MOCK_COMPANIES_ALL_PROVINCES);
  const [heatmapRows, setHeatmapRows] = useState([]);
  const [selectedProvince, setSelectedProvince] = useState("");
  const [domainQuery, setDomainQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Origen: estados de la nueva barra de filtros superior.
  // Fin: controlan empleados, pack/producto Hotnets y entorno.
  const [employeeRange, setEmployeeRange] = useState("all");
  const [packOrProduct, setPackOrProduct] = useState("");
  const [environment, setEnvironment] = useState("");

  // Origen: carga inicial de /potenciales, /empresas y /mapa-calor.
  // Fin: alimenta el listado global y las estadísticas provinciales de nota_media.
  useEffect(() => {
    let isMounted = true;

    async function loadInitialData() {
      setLoading(true);
      setLoadError(false);

      try {
        const [potencialesRes, empresasRes, heatmapRes] = await Promise.all([
          dataService.getDataPotenciales({ limit: 200, offset: 0 }),
          dataService.getDataEmpresas({ limit: 200, offset: 0 }),
          dataService.getDataMapaCalor(
            packOrProduct ? { producto: packOrProduct } : {}
          ),
        ]);

        if (!isMounted) return;

        const potencialesList = extractNormalizedList(potencialesRes);
        const empresasList = extractNormalizedList(empresasRes);

        // Combinamos potenciales (con recomendación/estado/probabilidad) y catálogo de empresas
        const mergedMap = new Map();
        for (const emp of empresasList) {
          mergedMap.set((emp.dominio || emp.id).toLowerCase(), emp);
        }
        for (const pot of potencialesList) {
          const key = (pot.dominio || pot.id).toLowerCase();
          const prev = mergedMap.get(key) || {};
          mergedMap.set(key, {
            ...prev,
            ...pot,
            _entorno:
              pot._entorno !== "No especificado"
                ? pot._entorno
                : prev._entorno || "No especificado",
          });
        }

        const mergedList = Array.from(mergedMap.values());
        if (mergedList.length > 0) {
          setCompanies(mergedList);
        }

        if (Array.isArray(heatmapRes?.datos)) {
          setHeatmapRows(heatmapRes.datos);
        }
      } catch {
        if (!isMounted) return;
        setLoadError(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, [packOrProduct]);

  // Origen: cambio de provincia seleccionada en el mapa.
  // Fin: consulta todas las empresas de esa provincia en /potenciales y /empresas.
  useEffect(() => {
    if (!selectedProvince) return;
    let isMounted = true;

    async function loadProvinceCompanies() {
      setLoading(true);
      try {
        const [provPotRes, provEmpRes] = await Promise.all([
          dataService.getDataPotenciales({
            provincia: selectedProvince,
            producto: packOrProduct || undefined,
            limit: 500,
            offset: 0,
          }),
          dataService.getDataEmpresas({
            provincia: selectedProvince,
            limit: 500,
            offset: 0,
          }),
        ]);

        if (!isMounted) return;

        const provPot = extractNormalizedList(provPotRes);
        const provEmp = extractNormalizedList(provEmpRes);
        const combinedProv = [...provPot, ...provEmp];

        if (combinedProv.length > 0) {
          setCompanies((current) => {
            const others = current.filter(
              (c) =>
                (c.provincia || "").trim().toLowerCase() !==
                selectedProvince.trim().toLowerCase()
            );
            const dedup = new Map();
            for (const item of [...combinedProv, ...others]) {
              dedup.set((item.dominio || item.id).toLowerCase(), item);
            }
            return Array.from(dedup.values());
          });
        }
      } catch {
        if (!isMounted) return;
        setLoadError(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProvinceCompanies();
    return () => {
      isMounted = false;
    };
  }, [selectedProvince, packOrProduct]);

  // Origen: heatmapRows de /mapa-calor.
  // Fin: estadísticas provinciales basadas en nota_media para pintar todos los segmentos.
  const provinceStats = useMemo(
    () => buildHeatmapStatsByNotaMedia(heatmapRows),
    [heatmapRows]
  );

  // Origen: companies y filtros activos.
  // Fin: listado final filtrado y ordenado por empleados y probabilidad de venta real.
  const visibleCompanies = useMemo(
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

  // Origen: clic en "Limpiar filtros".
  // Fin: restablece empleados, pack/producto, entorno y provincia.
  function handleResetFilters() {
    setEmployeeRange("all");
    setPackOrProduct("");
    setEnvironment("");
    setSelectedProvince("");
    setDomainQuery("");
  }

  return (
    <div className="hs-dashboard">
      {/* Origen: cabecera superior y buscador por dominio */}
      <DashboardTopbar
        selectedProvince={selectedProvince}
        domainQuery={domainQuery}
        onDomainChange={setDomainQuery}
      />

      {/* Origen: barra de filtros encima del mapa y del listado */}
      <DashboardFiltersBar
        employeeRange={employeeRange}
        onEmployeeRangeChange={setEmployeeRange}
        packOrProduct={packOrProduct}
        onPackOrProductChange={setPackOrProduct}
        environment={environment}
        onEnvironmentChange={setEnvironment}
        onResetFilters={handleResetFilters}
      />

      {/* Origen: división principal en mapa (izquierda) y listado (derecha) */}
      <main className="hs-dashboard__split">
        <section className="hs-col-left" aria-label="Mapa de España">
          <DashboardHeatmap
            provinceStats={provinceStats}
            selectedProvince={selectedProvince}
            onSelectProvince={setSelectedProvince}
          />
        </section>

        <CompanyListSection
          visibleCompanies={visibleCompanies}
          selectedProvince={selectedProvince}
          loading={loading}
          loadError={loadError}
          onSelectCompany={setSelectedCompany}
        />
      </main>
      {/* Fin división principal */}

      {/* Origen: modal de detalle y descarga de PDF */}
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