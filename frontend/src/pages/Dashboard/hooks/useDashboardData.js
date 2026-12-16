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

import { useCallback, useEffect, useState } from "react";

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

// ----------------------------------------------------------------------------
// HOOK: useDashboardData
// PARÁMETRO: packOrProduct -> Filtro de pack/producto activo; se envía como
//            parámetro `{ producto: packOrProduct }` a GET /data/mapa-calor.
// ----------------------------------------------------------------------------
export function useDashboardData(packOrProduct) {
  // Arranca vacío ([]) para evitar el parpadeo de datos mock al recargar
  const [companies, setCompanies] = useState([]);
  // Filas crudas devueltas por GET /data/mapa-calor
  const [heatmapRows, setHeatmapRows] = useState([]);
  // True mientras se consultan las fuentes iniciales del dashboard
  const [loading, setLoading] = useState(true);
  // True solo si fallan simultáneamente /potenciales y /empresas
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    // SUBPROCESO: enrichListEnvironments
    // MOTIVO: Los listados generales no traen el entorno real; ese dato viene
    //         en GET /data/empresas/:dominio.
    // QUÉ HACE: Recorre los dominios únicos con 6 peticiones concurrentes y va
    //           actualizando `company._entorno` en el estado `companies`.
    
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
            // GET /data/empresas/:dominio vía src/services/data.service.js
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
            // Si falla un dominio concreto, conserva su registro actual.
          }
        }
      }

      await Promise.all(
        Array.from({ length: Math.min(concurrency, domains.length) }, () =>
          worker()
        )
      );
    }

    // ------------------------------------------------------------------------
    // CARGA INICIAL: fetchDashboardSources
    // CONECTA CON src/services/data.service.js:
    //   - getDataPotenciales({ limit: 200, offset: 0 }) -> GET /data/potenciales
    //   - getDataEmpresas({ limit: 200, offset: 0 })    -> GET /data/empresas
    //   - getDataMapaCalor(mapParams)                   -> GET /data/mapa-calor
    // ------------------------------------------------------------------------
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
        // Lanza el enriquecimiento de `_entorno` en las tarjetas del listado
        enrichListEnvironments(combined);
      } else if (potRes.status === "rejected" && empRes.status === "rejected") {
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
    loadError,
    enrichCompanyDetail,
  };
}