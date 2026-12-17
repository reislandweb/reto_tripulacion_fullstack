// src/Dashboard/hooks/useDashboardData.js
// ============================================================================
// PROPÓSITO: Hook personalizado que concentra toda la obtención, fusión,
//            normalización y enriquecimiento de datos del Dashboard.
// CONECTA CON:
//   - ../../services/data.service.js (peticiones GET al backend)
//   - ../../utils/dashboardDataMapper.js (normalización de cada registro)
//   - ../../utils/companyEnvironment.js (resolución del entorno real)
//   - ../../data/mockCompaniesAllProvinces.js (fallback si fallan ambos listados)
// RETORNA: { companies, heatmapRows, loading, loadError, enrichCompanyDetail }
// ============================================================================

import { useCallback, useEffect, useRef, useState } from "react";

// Cliente HTTP centralizado: expone getDataPotenciales, getDataEmpresas,
// getDataMapaCalor y getDataEmpresasByDominio
import dataService from "../../../services/data.service.js";
// Resuelve el entorno (ej. "Microsoft 365", "Google Workspace") a partir de
// `senales.proveedor_correo` y `puntuaciones[].motivos`
import { resolveCompanyEnvironment } from "../../../utils/companyEnvironment.js";
// Transforma un registro crudo de API/mock al formato uniforme de la UI
import { normalizeCompanyRecord } from "../../../utils/dashboardDataMapper.js";

// ----------------------------------------------------------------------------
// FUNCIÓN: parseNormalizedRecords
// ORIGEN: Respuesta cruda de GET /data/empresas o GET /data/potenciales.
// CONEXIÓN: Llama a normalizeCompanyRecord() en src/utils/dashboardDataMapper.js.
// QUÉ DEVUELVE: Array de empresas ya normalizadas (o [] si no hay datos).
// ----------------------------------------------------------------------------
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

// ----------------------------------------------------------------------------
// FUNCIÓN: mergeCompanySources
// ORIGEN: Listas ya normalizadas procedentes de /empresas y /potenciales.
// QUÉ HACE: Une ambas listas usando `dominio` (o `id`) en minúsculas como clave
//           única para no duplicar empresas y conserva el mejor `_entorno`.
// QUÉ DEVUELVE: Array único de empresas listo para `setCompanies`.
// ----------------------------------------------------------------------------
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

// ----------------------------------------------------------------------------
// FUNCIÓN: buildEnrichedCompany
// ORIGEN: Empresa base del listado + respuesta de GET /data/empresas/:dominio.
// CONEXIÓN: Llama a resolveCompanyEnvironment() en src/utils/companyEnvironment.js.
// QUÉ HACE: Si el endpoint de detalle devuelve un entorno válido (distinto de
//           "No especificado"), crea una copia de la empresa con `_entorno`,
//           `_senales` y `_puntuaciones` actualizados. Si no, devuelve `null`.
// ----------------------------------------------------------------------------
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

async function enrichListEnvironments(list, requestGeneration, generation, setCompanies) {
  const domains = Array.from(
    new Set(list.map((item) => String(item?.dominio || "").trim()).filter(Boolean))
  );
  const concurrency = 6;
  let index = 0;

  async function worker() {
    while (index < domains.length && requestGeneration === generation.current) {
      const currentDomain = domains[index++];
      try {
        const res = await dataService.getDataEmpresasByDominio(currentDomain);
        if (requestGeneration !== generation.current) return;
        setCompanies((prev) => prev.map((company) => {
          const domain = String(company?.dominio || "").trim().toLowerCase();
          if (domain !== currentDomain.toLowerCase()) return company;
          return buildEnrichedCompany(company, res) || company;
        }));
      } catch {
        // Si falla un dominio concreto, conserva los datos del listado.
      }
    }
  }

  try {
    await Promise.all(
      Array.from({ length: Math.min(concurrency, domains.length) }, () => worker())
    );
  } catch (error) {
    console.error("Error al enriquecer empresas:", error);
  }
}

// ----------------------------------------------------------------------------
// HOOK: useDashboardData
// PARÁMETRO: packOrProduct -> Filtro de pack/producto activo; se envía como
//            parámetro `{ producto: packOrProduct }` a GET /data/mapa-calor.
// ----------------------------------------------------------------------------
export function useDashboardData(packOrProduct, selectedProvince = "") {
  const pageSize = 25;
  // Arranca vacío ([]) para evitar el parpadeo de datos mock al recargar
  const [companies, setCompanies] = useState([]);
  // Filas crudas devueltas por GET /data/mapa-calor
  const [heatmapRows, setHeatmapRows] = useState([]);
  // True mientras se consultan las fuentes iniciales del dashboard
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  // True solo si fallan simultáneamente /potenciales y /empresas
  const [loadError, setLoadError] = useState(false);
  const offsets = useRef({ empresas: 0, potenciales: 0 });
  const sourceHasMore = useRef({ empresas: true, potenciales: true });
  const lastPageSignatures = useRef({ empresas: "", potenciales: "" });
  const requestInFlight = useRef(false);
  const generation = useRef(0);

  const loadNextPage = useCallback(async (isInitial = false) => {
    if (requestInFlight.current || (!isInitial && !sourceHasMore.current.empresas && !sourceHasMore.current.potenciales)) return;

    requestInFlight.current = true;
    const requestGeneration = generation.current;
    if (isInitial) setLoading(true);
    else setLoadingMore(true);

    try {
    const requests = [
      sourceHasMore.current.potenciales
        ? dataService.getDataPotenciales({ limit: pageSize, offset: offsets.current.potenciales, provincia: selectedProvince })
        : Promise.resolve(null),
      sourceHasMore.current.empresas
        ? dataService.getDataEmpresas({ limit: pageSize, offset: offsets.current.empresas, provincia: selectedProvince })
        : Promise.resolve(null),
    ];

    const [potRes, empRes] = await Promise.allSettled(requests);
    if (requestGeneration !== generation.current) {
      return;
    }

    const potenciales = potRes.status === "fulfilled" && potRes.value
      ? parseNormalizedRecords(potRes.value)
      : [];
    const empresas = empRes.status === "fulfilled" && empRes.value
      ? parseNormalizedRecords(empRes.value)
      : [];

    if (potRes.status === "fulfilled" && potRes.value) {
      const signature = potenciales.map((item) => String(item.dominio || item.id || "").toLowerCase()).join("|");
      sourceHasMore.current.potenciales = potenciales.length === pageSize && signature !== lastPageSignatures.current.potenciales;
      lastPageSignatures.current.potenciales = signature;
      offsets.current.potenciales += pageSize;
    } else if (potRes.status === "rejected") {
      sourceHasMore.current.potenciales = false;
    }
    if (empRes.status === "fulfilled" && empRes.value) {
      const signature = empresas.map((item) => String(item.dominio || item.id || "").toLowerCase()).join("|");
      sourceHasMore.current.empresas = empresas.length === pageSize && signature !== lastPageSignatures.current.empresas;
      lastPageSignatures.current.empresas = signature;
      offsets.current.empresas += pageSize;
    } else if (empRes.status === "rejected") {
      sourceHasMore.current.empresas = false;
    }

    const combined = mergeCompanySources(empresas, potenciales);
    if (combined.length) {
      setCompanies((prev) => mergeCompanySources(prev, combined));
      setLoadError(false);
      enrichListEnvironments(combined, requestGeneration, generation, setCompanies);
    } else if (
      isInitial &&
      potRes.status === "rejected" &&
      empRes.status === "rejected"
    ) {
      setLoadError(true);
    }

    setHasMore(sourceHasMore.current.empresas || sourceHasMore.current.potenciales);
    } catch (error) {
      console.error("Error al cargar empresas:", error);
      if (requestGeneration === generation.current) setLoadError(true);
    } finally {
      if (requestGeneration === generation.current) {
        setLoading(false);
        setLoadingMore(false);
        requestInFlight.current = false;
      }
    }
  }, [selectedProvince]);

  useEffect(() => {
    generation.current += 1;
    const currentGeneration = generation.current;
    offsets.current = { empresas: 0, potenciales: 0 };
    sourceHasMore.current = { empresas: true, potenciales: true };
    lastPageSignatures.current = { empresas: "", potenciales: "" };
    requestInFlight.current = false;
    setCompanies([]);
    setHeatmapRows([]);
    setHasMore(true);
    setLoadError(false);

    // ------------------------------------------------------------------------
    // CARGA INICIAL: carga mapa y primer lote de empresas.
    // CONECTA CON src/services/data.service.js:
    //   - getDataPotenciales({ limit: 200, offset: 0 }) -> GET /data/potenciales
    //   - getDataEmpresas({ limit: 200, offset: 0 })    -> GET /data/empresas
    //   - getDataMapaCalor(mapParams)                   -> GET /data/mapa-calor
    // ------------------------------------------------------------------------
    async function fetchDashboardSources() {
      try {
        const mapParams = packOrProduct ? { producto: packOrProduct } : {};
        const [mapRes] = await Promise.allSettled([
          dataService.getDataMapaCalor(mapParams),
          loadNextPage(true),
        ]);
        if (currentGeneration !== generation.current) return;
        if (mapRes.status === "fulfilled" && Array.isArray(mapRes.value?.datos)) {
          setHeatmapRows(mapRes.value.datos);
        }
      } catch (error) {
        console.error("Error al cargar el dashboard:", error);
        if (currentGeneration === generation.current) setLoadError(true);
      }
    }

    fetchDashboardSources();
    return () => {
      generation.current += 1;
    };
  }, [packOrProduct, loadNextPage]);

  // --------------------------------------------------------------------------
  // FUNCIÓN EXPUESTA: enrichCompanyDetail
  // CUÁNDO SE LLAMA: Al pulsar "+ info" en una tarjeta (handleSelectCompany).
  // QUÉ HACE: Consulta GET /data/empresas/:dominio para esa empresa concreta,
  //           actualiza el array `companies` y devuelve la empresa enriquecida.
  // --------------------------------------------------------------------------
  const enrichCompanyDetail = useCallback(async (company) => {
    const domain = String(company?.dominio || "").trim();
    if (!domain) return company;

    try {
      const res = await dataService.getDataEmpresasByDominio(domain);
      const enrichedCompany = buildEnrichedCompany(company, res);
      if (!enrichedCompany) return company;

      setCompanies((prev) =>
        prev.map((item) => {
          const itemKey = String(item.dominio || item.id || "")
            .trim()
            .toLowerCase();
          return itemKey === domain.toLowerCase() ? enrichedCompany : item;
        })
      );

      return enrichedCompany;
    } catch {
      return company;
    }
  }, []);

  return {
    companies,
    heatmapRows,
    loading,
    loadingMore,
    hasMore,
    loadNextPage,
    loadError,
    enrichCompanyDetail,
  };
}
