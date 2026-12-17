// src/utils/dashboardDataMapper.js
// Origen: respuestas de /potenciales, /empresas y /mapa-calor.
// Fin: normaliza registros, calcula porcentaje redondo (0-100), resuelve entorno,
//      agrupa nota_media por provincia y filtra/ordena por empleados y probabilidad.

import { getEmployeeCount } from "./companyScoring.js";
import { resolveCompanyEnvironment } from "./companyEnvironment.js";

// Origen: catálogo de planes/packs recomendados de Hotnets.
// Fin: opciones para el selector de pack/producto en la barra de filtros.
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

// Origen: identificadores técnicos de planes y soluciones de Hotnets.
// Fin: diccionario de nombres legibles para tarjetas y detalle.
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

// Origen: tramos de plantilla laboral para filtrar empresas.
// Fin: opciones del filtro de empleados.
export const EMPLOYEE_RANGE_OPTIONS = [
  { value: "all", label: "Todos los empleados" },
  { value: "1-10", label: "1 – 10 empleados" },
  { value: "11-50", label: "11 – 50 empleados" },
  { value: "51-200", label: "51 – 200 empleados" },
  { value: "201+", label: "Más de 200 empleados" },
];

// Origen: entornos tecnológicos principales de empresa.
// Fin: opciones del filtro por entorno.
export const ENVIRONMENT_FILTER_OPTIONS = [
  { value: "", label: "Todos los entornos" },
  { value: "Windows", label: "Windows" },
  { value: "Mac", label: "Mac" },
  { value: "Microsoft 365", label: "Microsoft 365" },
  { value: "Google Workspace", label: "Google Workspace" },
];

// Origen: código técnico con guiones bajos (ej. "plan_4_compliance_awareness").
// Fin: devuelve etiqueta legible o "Sin pack asignado".
export function formatHotnetsCode(code) {
  if (!code) return "Sin pack asignado";
  if (HOTNETS_LABELS[code]) return HOTNETS_LABELS[code];

  return String(code)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

// Origen: campos prob_venta, nota_producto y lead_score del registro/recomendación.
// Fin: devuelve un número entero redondo de 0 a 100 para el badge de probabilidad.
export function getMostRealSaleProbability(raw = {}, rec = {}) {
  // Origen: prob_venta decimal del modelo (ej. 0.006 -> * 10000 = 60).
  // Fin: escala y redondea a entero entre 0 y 100.
  if (typeof rec.prob_venta === "number" && Number.isFinite(rec.prob_venta)) {
    const scaled = rec.prob_venta <= 1 ? rec.prob_venta * 10000 : rec.prob_venta;
    return Math.max(0, Math.min(100, Math.round(scaled)));
  }

  // Origen: nota_producto como respaldo numérico directo (0-100).
  // Fin: devuelve entero redondo entre 0 y 100.
  if (typeof raw.nota_producto === "number" && Number.isFinite(raw.nota_producto)) {
    return Math.max(0, Math.min(100, Math.round(raw.nota_producto)));
  }

  // Origen: lead_score como último respaldo numérico (0-100).
  // Fin: devuelve entero redondo entre 0 y 100.
  if (typeof rec.lead_score === "number" && Number.isFinite(rec.lead_score)) {
    return Math.max(0, Math.min(100, Math.round(rec.lead_score)));
  }

  return 0;
}

// Origen: registro crudo de /potenciales o /empresas (y ficha detalle si existe).
// Fin: objeto de empresa normalizado listo para tarjetas, filtros y ordenación.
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
    _entorno: resolveCompanyEnvironment(raw, emp, rec),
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

// Origen: array de filas de /mapa-calor.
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

// Origen: lista de empresas normalizadas y filtros activos.
// Fin: filtra por provincia, dominio, empleados, pack/producto y entorno,
//      y ordena por lead score, probabilidad de venta y número de empleados.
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
      if (
        cleanProvince &&
        (company.provincia || "").trim().toLowerCase() !== cleanProvince
      ) {
        return false;
      }

      if (
        cleanDomain &&
        !(company.dominio || "").toLowerCase().includes(cleanDomain)
      ) {
        return false;
      }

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

      if (
        cleanEnv &&
        !(company._entorno || "").toLowerCase().includes(cleanEnv)
      ) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      const leadDiff = (b._leadScore ?? 0) - (a._leadScore ?? 0);
      if (leadDiff !== 0) return leadDiff;

      const probabilityDiff =
        (b._saleProbability ?? 0) - (a._saleProbability ?? 0);
      if (probabilityDiff !== 0) return probabilityDiff;

      return getEmployeeCount(b) - getEmployeeCount(a);
    });
}
