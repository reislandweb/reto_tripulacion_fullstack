// src/Dashboard/Dashboard.jsx
// Origen: dataService, dashboardDataMapper, companyEnvironment, companyPdf y componentes del Dashboard.
// Fin: coordina estado de empresas, enriquecimiento de entorno en el listado, filtros, mapa y modal.

import { useEffect, useMemo, useState } from "react";
import dataService from "../../services/data.service.js";
import { resolveCompanyEnvironment } from "../../utils/companyEnvironment.js";
import {
  buildHeatmapStatsByNotaMedia,
  filterAndSortCompanies,
  normalizeCompanyRecord,
} from "../../utils/dashboardDataMapper.js";
import { downloadCompanyPdf } from "../../utils/companyPdf.js";
import DashboardTopbar from "./components/DashboardTopbar.jsx";
import DashboardFiltersBar from "./components/DashboardFiltersBar.jsx";
import DashboardHeatmap from "./components/DashboardHeatmap.jsx";
import CompanyListSection from "./components/CompanyListSection.jsx";
import CompanyDetailModal from "./components/CompanyDetailModal.jsx";
import "./Dashboard.scss";

// Origen: respuesta cruda de un endpoint de empresas o potenciales.
// Fin: devuelve array de registros normalizados listos para filtros y tarjetas.
function parseNormalizedRecords(response) {
  const list = Array.isArray(response?.datos)
    ? response.datos
    : Array.isArray(response)
      ? response
      : [];

  return list
    .map((item, idx) => normalizeCompanyRecord(item, idx))
    .filter(Boolean);
}

// Origen: listas normalizadas de /empresas y /potenciales.
// Fin: fusiona por dominio/id conservando el mejor entorno disponible.
function mergeCompanySources(empresasList = [], potencialesList = []) {
  const merged = new Map();

  for (const emp of empresasList) {
    const key = String(emp.dominio || emp.id || "").toLowerCase();
    if (!key) continue;
    merged.set(key, emp);
  }

  for (const pot of potencialesList) {
    const key = String(pot.dominio || pot.id || "").toLowerCase();
    if (!key) continue;
    const prev = merged.get(key) || {};
    merged.set(key, {
      ...prev,
      ...pot,
      _entorno:
        pot._entorno && pot._entorno !== "No especificado"
          ? pot._entorno
          : prev._entorno && prev._entorno !== "No especificado"
            ? prev._entorno
            : "No especificado",
    });
  }

  return Array.from(merged.values());
}

// Origen: objeto de detalle devuelto por GET /data/empresas/:dominio y empresa base.
// Fin: devuelve un objeto de empresa enriquecido si se resuelve un entorno válido.
function buildEnrichedCompany(baseCompany, detailResponse) {
  const payload = detailResponse?.datos ?? detailResponse ?? {};
  const resolvedEnv = resolveCompanyEnvironment(
    payload,
    payload.empresa,
    payload.recomendacion,
    baseCompany
  );

  if (!resolvedEnv || resolvedEnv === "No especificado") {
    return null;
  }

  return {
    ...baseCompany,
    ...(payload.empresa && typeof payload.empresa === "object"
      ? payload.empresa
      : {}),
    _entorno: resolvedEnv,
    _senales: payload.senales ?? baseCompany._senales ?? null,
    _puntuaciones: payload.puntuaciones ?? baseCompany._puntuaciones ?? null,
  };
}

// Origen: componente principal del dashboard comercial.
// Fin: gestiona carga inicial, entorno en tarjetas del listado, detalle, filtros, mapa y modal.
export default function Dashboard() {
  // Origen: estados principales de datos y selección.
  // Fin: almacenan empresas, mapa de calor, provincia activa y búsqueda por dominio.
  const [companies, setCompanies] = useState([]);
  const [heatmapRows, setHeatmapRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [selectedProvince, setSelectedProvince] = useState("");
  const [domainQuery, setDomainQuery] = useState("");
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [employeeRange, setEmployeeRange] = useState("all");
  const [packOrProduct, setPackOrProduct] = useState("");
  const [environment, setEnvironment] = useState("");

  useEffect(() => {
    let active = true;

    async function enrichListEnvironments(list) {
      const domains = Array.from(
        new Set(
          list
            .map((item) => String(item?.dominio || "").trim())
            .filter(Boolean)
        )
      );

      const concurrency = 6;
      let index = 0;

      async function worker() {
        while (index < domains.length && active) {
          const currentDomain = domains[index++];
          try {
            const res = await dataService.getDataEmpresasByDominio(currentDomain);
            if (!active) return;

            setCompanies((prev) =>
              prev.map((company) => {
                const compDomain = String(company?.dominio || "")
                  .trim()
                  .toLowerCase();
                if (compDomain !== currentDomain.toLowerCase()) return company;

                const enriched = buildEnrichedCompany(company, res);
                return enriched || company;
              })
            );
          } catch {
            // Si falla el detalle de un dominio concreto, conserva su registro actual.
          }
        }
      }

      await Promise.all(
        Array.from({ length: Math.min(concurrency, domains.length) }, () =>
          worker()
        )
      );
    }

    async function fetchDashboardSources() {
      setLoading(true);
      setLoadError(false);

      const mapParams = packOrProduct ? { producto: packOrProduct } : {};

      const [potRes, empRes, mapRes] = await Promise.allSettled([
        dataService.getDataPotenciales({ limit: 200, offset: 0 }),
        dataService.getDataEmpresas({ limit: 200, offset: 0 }),
        dataService.getDataMapaCalor(mapParams),
      ]);

      if (!active) return;

      const potenciales =
        potRes.status === "fulfilled"
          ? parseNormalizedRecords(potRes.value)
          : [];
      const empresas =
        empRes.status === "fulfilled" ? parseNormalizedRecords(empRes.value) : [];

      const combined = mergeCompanySources(empresas, potenciales);

      if (combined.length > 0) {
        setCompanies(combined);
        setLoadError(false);
        enrichListEnvironments(combined);
      } else if (potRes.status === "rejected" && empRes.status === "rejected") {
        const fallbackCompanies = MOCK_COMPANIES_ALL_PROVINCES.map(
          (item, idx) => normalizeCompanyRecord(item, idx)
        ).filter(Boolean);
        setCompanies(fallbackCompanies);
        setLoadError(true);
      } else {
        setCompanies([]);
      }

      if (mapRes.status === "fulfilled" && Array.isArray(mapRes.value?.datos)) {
        setHeatmapRows(mapRes.value.datos);
      }

      setLoading(false);
    }

    fetchDashboardSources();
    return () => {
      active = false;
    };
  }, [packOrProduct]);

  const provinceStats = useMemo(
    () => buildHeatmapStatsByNotaMedia(heatmapRows),
    [heatmapRows]
  );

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

  // Origen: empresa seleccionada al pulsar "+ info" en una tarjeta.
  // Fin: abre el modal y asegura que tarjeta y modal tengan el entorno resuelto de /data/empresas/:dominio.
  async function handleSelectCompany(company) {
    setSelectedCompany(company);

    const domain = String(company?.dominio || "").trim();
    if (!domain) return;

    try {
      const res = await dataService.getDataEmpresasByDominio(domain);
      const enrichedCompany = buildEnrichedCompany(company, res);
      if (!enrichedCompany) return;

      setCompanies((prev) =>
        prev.map((item) => {
          const itemKey = String(item.dominio || item.id || "")
            .trim()
            .toLowerCase();
          return itemKey === domain.toLowerCase() ? enrichedCompany : item;
        })
      );

      setSelectedCompany((current) => {
        if (!current) return current;
        const currentKey = String(current.dominio || current.id || "")
          .trim()
          .toLowerCase();
        return currentKey === domain.toLowerCase() ? enrichedCompany : current;
      });
    } catch {
      // Si falla la petición de detalle, mantiene los datos actuales sin romper la UI.
    }
  }

  function handleResetFilters() {
    setEmployeeRange("all");
    setPackOrProduct("");
    setEnvironment("");
    setSelectedProvince("");
    setDomainQuery("");
  }

  return (
    <div className="hs-dashboard">
      <DashboardTopbar
        selectedProvince={selectedProvince}
        domainQuery={domainQuery}
        onDomainChange={setDomainQuery}
      />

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
          onSelectCompany={handleSelectCompany}
        />
      </main>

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