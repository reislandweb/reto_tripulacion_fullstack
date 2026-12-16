// src/utils/dashboardDataMapper.js
// Origen: respuestas de /api/v1/potenciales, /api/v1/empresas y /api/v1/mapa-calor.
// Fin: normalizar registros de empresa, extraer la probabilidad de venta más real,
//      formatear packs/productos de Hotnets, detectar entorno y agrupar nota_media por provincia.

import { getEmployeeCount, getEnvironment } from "./companyScoring.js";

// Origen: catálogo de planes/packs recomendados por el modelo comercial de Hotnets.
// Fin: diccionario de etiquetas legibles para mostrar en tarjetas y filtros.
export const HOTNETS_PACK_OPTIONS = [
  { value: "", label: "Todos los packs" },
  {
    value: "plan_4_compliance_awareness",
    label: "Plan 4 · Compliance & Awareness",
  },
  { value: "plan_3_enterprise", label: "Plan 3 · Enterprise" },
  { value: "plan_2_growth", label: "Plan 2 · Growth" },
  { value: "plan_1_essential", label: "Plan 1 · Essential" },
];

// Origen: catálogo de productos/soluciones de Hotnets (nba y siguientes_productos).
// Fin: etiquetas legibles para packs, soluciones y filtro de productos.
const HOTNETS_LABELS = {
  plan_4_compliance_awareness: "Plan 4 · Compliance & Awareness",
  plan_3_enterprise: "Plan 3 · Enterprise",
  plan_2_growth: "Plan 2 · Growth",
  plan_1_essential: "Plan 1 · Essential",
  total_backup: "Total Backup",
  total_protection: "Total Protection",
  dmarc_manager: "DMARC Manager",
  security_awareness: "Security Awareness",
};

// Origen: tramos de empleados para la barra de filtros superior.
// Fin: opciones de rango de plantilla laboral.
export const EMPLOYEE_RANGE_OPTIONS = [
  { value: "all", label: "Todos los empleados" },
  { value: "1-10", label: "1 – 10 empleados" },
  { value: "11-50", label: "11 – 50 empleados" },
  { value: "51-200", label: "51 – 200 empleados" },
  { value: "201+", label: "Más de 200 empleados" },
];

// Origen: entornos tecnológicos principales para la barra de filtros superior.
// Fin: opciones de filtro por entorno (Windows, Mac, Microsoft 365).
export const ENVIRONMENT_FILTER_OPTIONS = [
  { value: "", label: "Todos los entornos" },
  { value: "Windows", label: "Windows" },
  { value: "Mac", label: "Mac" },
  { value: "Microsoft 365", label: "Microsoft 365" },
];

// Origen: código técnico con guiones bajos (ej. "plan_4_compliance_awareness" o "total_backup").
// Fin: devuelve texto comercial legible.
export function formatHotnetsCode(code) {
  if (!code) return "Sin pack asignado";
  if (HOTNETS_LABELS[code]) return HOTNETS_LABELS[code];

  return String(code)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

// Origen: objeto crudo de /potenciales o /empresas y su subobjeto recomendacion.
// Fin: calcula la probabilidad de venta más real (priorizando prob_venta -> nota_producto -> lead_score).
export function getMostRealSaleProbability(raw = {}, rec = {}) {
  if (typeof rec.prob_venta === "number" && Number.isFinite(rec.prob_venta)) {
    const percentage = rec.prob_venta <= 1 ? rec.prob_venta * 100 : rec.prob_venta;
    return Math.max(0, Math.min(100, Math.round(percentage * 10) / 10));
  }

  if (typeof raw.nota_producto === "number" && Number.isFinite(raw.nota_producto)) {
    return Math.max(0, Math.min(100, Math.round(raw.nota_producto)));
  }

  if (typeof rec.lead_score === "number" && Number.isFinite(rec.lead_score)) {
    return Math.max(0, Math.min(100, Math.round(rec.lead_score)));
  }

  return 0;
}

// Origen: empresa y recomendación normalizadas.
// Fin: devuelve entorno normalizado ("Windows", "Mac", "Microsoft 365" u otro valor disponible).
function resolveEnvironment(emp = {}, rec = {}) {
  const fromScoring = getEnvironment({ ...rec, ...emp });
  if (fromScoring && fromScoring !== "No especificado") {
    const lower = fromScoring.toLowerCase();
    if (lower.includes("win")) return "Windows";
    if (lower.includes("mac") || lower.includes("apple")) return "Mac";
    if (lower.includes("365") || lower.includes("office") || lower.includes("microsoft")) {
      return "Microsoft 365";
    }
    return fromScoring;
  }
  return "No especificado";
}

// Origen: un registro individual de /api/v1/potenciales o /api/v1/empresas.
// Fin: devuelve un objeto de empresa unificado y listo para tarjetas, filtros y ordenación.
export function normalizeCompanyRecord(raw, idx = 0) {
  if (!raw || typeof raw !== "object") return null;

  const emp = raw.empresa && typeof raw.empresa === "object" ? raw.empresa : raw;
  const rec =
    raw.recomendacion && typeof raw.recomendacion === "object"
      ? raw.recomendacion
      : {};

  const domain = emp.dominio || rec.dominio || "";
  const saleProbability = getMostRealSaleProbability(raw, rec);
  const leadScore =
    typeof rec.lead_score === "number" && Number.isFinite(rec.lead_score)
      ? Math.round(rec.lead_score)
      : null;

  const segmento =
    rec.segmento ||
    (saleProbability >= 80
      ? "alta"
      : saleProbability >= 50
        ? "media"
        : "baja");

  const nextProducts = Array.isArray(rec.siguientes_productos)
    ? rec.siguientes_productos
    : [];

  const packCode = rec.plan_recomendado || "";
  const nbaCode = rec.nba || "";

  return {
    ...emp,
    id: emp.id || domain || `company-${idx}`,
    dominio: domain,
    razon_social: emp.razon_social || domain || "Sin razón social",
    provincia: (emp.provincia || "").trim(),
    empleados: emp.empleados ?? null,
    _entorno: resolveEnvironment(emp, rec),
    _packCode: packCode,
    _packLabel: formatHotnetsCode(packCode),
    _nbaCode: nbaCode,
    _nbaLabel: nbaCode ? formatHotnetsCode(nbaCode) : "",
    _productos: nextProducts,
    _estado: rec.estado || "sin estado",
    _segmento: segmento,
    _saleProbability: saleProbability,
    _leadScore: leadScore,
    _isHighPotentialLead: typeof leadScore === "number" && leadScore >= 95,
    _recomendacion: Object.keys(rec).length ? rec : null,
  };
}

// Origen: array de filas devueltas por GET /api/v1/mapa-calor.
// Fin: agrupa por provincia calculando la media de nota_media para pintar todos los segmentos.
export function buildHeatmapStatsByNotaMedia(rows = []) {
  if (!Array.isArray(rows) || rows.length === 0) return [];

  const groupedByProvince = new Map();

  for (const row of rows) {
    const prov = (row?.provincia || "").trim();
    if (!prov) continue;

    const count = Number(row?.empresas_llamar) || 0;
    const highCount = Number(row?.segmento_alta) || 0;
    const notaMedia = Number(row?.nota_media) || 0;

    if (!groupedByProvince.has(prov)) {
      groupedByProvince.set(prov, {
        name: prov,
        total: 0,
        highCount: 0,
        weightedNotaSum: 0,
        rawNotaSum: 0,
        entries: 0,
      });
    }

    const current = groupedByProvince.get(prov);
    current.total += count;
    current.highCount += highCount;
    current.weightedNotaSum += notaMedia * count;
    current.rawNotaSum += notaMedia;
    current.entries += 1;
  }

  return Array.from(groupedByProvince.values()).map((entry) => {
    const avgNota =
      entry.total > 0
        ? Math.round((entry.weightedNotaSum / entry.total) * 10) / 10
        : entry.entries > 0
          ? Math.round((entry.rawNotaSum / entry.entries) * 10) / 10
          : 0;

    return {
      name: entry.name,
      value: avgNota,
      total: entry.total,
      highCount: entry.highCount,
    };
  });
}

// Origen: lista de empresas normalizadas y objeto de filtros activos.
// Fin: aplica filtros de provincia, dominio, rango de empleados, pack/producto Hotnets y entorno,
//      y ordena por mayor número de empleados y mayor probabilidad de venta real.
export function filterAndSortCompanies(companies = [], filters = {}) {
  const {
    province = "",
    domainQuery = "",
    employeeRange = "all",
    packOrProduct = "",
    environment = "",
  } = filters;

  const cleanProvince = province.trim().toLowerCase();
  const cleanDomain = domainQuery.trim().toLowerCase();
  const cleanPack = packOrProduct.trim().toLowerCase();
  const cleanEnv = environment.trim().toLowerCase();

  return companies
    .filter((company) => {
      // Filtro por provincia seleccionada en el mapa
      if (
        cleanProvince &&
        (company.provincia || "").trim().toLowerCase() !== cleanProvince
      ) {
        return false;
      }

      // Filtro por texto en dominio
      if (
        cleanDomain &&
        !(company.dominio || "").toLowerCase().includes(cleanDomain)
      ) {
        return false;
      }

      // Filtro por rango de empleados
      const empCount = getEmployeeCount(company);
      if (employeeRange === "1-10" && !(empCount >= 1 && empCount <= 10)) {
        return false;
      }
      if (employeeRange === "11-50" && !(empCount >= 11 && empCount <= 50)) {
        return false;
      }
      if (employeeRange === "51-200" && !(empCount >= 51 && empCount <= 200)) {
        return false;
      }
      if (employeeRange === "201+" && !(empCount >= 201)) {
        return false;
      }

      // Filtro por pack recomendado o producto Hotnets (plan_recomendado, nba o siguientes_productos)
      if (cleanPack) {
        const matchesPack = (company._packCode || "").toLowerCase() === cleanPack;
        const matchesNba = (company._nbaCode || "").toLowerCase() === cleanPack;
        const matchesNext = Array.isArray(company._productos)
          ? company._productos.some((p) => String(p).toLowerCase() === cleanPack)
          : false;

        if (!matchesPack && !matchesNba && !matchesNext) {
          return false;
        }
      }

      // Filtro por entorno tecnológico
      if (
        cleanEnv &&
        !(company._entorno || "").toLowerCase().includes(cleanEnv)
      ) {
        return false;
      }

      return true;
    })
    // Ordenación obligatoria: 1º mayor número de empleados, 2º mayor probabilidad de venta real
    .sort((a, b) => {
      const empDiff = getEmployeeCount(b) - getEmployeeCount(a);
      if (empDiff !== 0) return empDiff;

      const probDiff = (b._saleProbability ?? 0) - (a._saleProbability ?? 0);
      if (probDiff !== 0) return probDiff;

      return (b._leadScore ?? 0) - (a._leadScore ?? 0);
    });
}