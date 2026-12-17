// Extrae el entorno (Windows, Mac, Linux, M365, etc.) según cómo venga en el JSON de cada empresa
export function getEnvironment(company) {
  // Revisa las claves más habituales donde puede venir el entorno o sistema operativo
  const raw =
    company.entorno ||
    company.os ||
    company.sistema_operativo ||
    company.infraestructura?.entorno ||
    company.tecnologia?.entorno;

  // Si es un array (ej. ["Windows", "Mac"]), une los elementos en texto
  if (Array.isArray(raw)) return raw.join(", ") || "No especificado";
  // Si es un objeto (ej. { windows: true, mac: false }), toma las claves activas
  if (typeof raw === "object" && raw !== null) {
    return (
      Object.entries(raw)
        .filter(([, v]) => Boolean(v))
        .map(([k]) => k)
        .join(", ") || "No especificado"
    );
  }
  // Si es texto o número, lo devuelve como string; si falta, devuelve "No especificado"
  return raw ? String(raw) : "No especificado";
}

// Obtiene el número de empleados de forma segura (0 si falta o no es numérico)
export function getEmployeeCount(company) {
  const raw =
    company?.empleados ??
    company?.empresa?.empleados ??
    0;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

// Calcula la puntuación de oportunidad (0 a 100) a partir de los datos de la empresa
export function getOpportunityScore(company) {
  // Si el JSON ya incluye un score numérico explícito, lo normaliza entre 0 y 100
  const explicit =
    company.oportunidad_score ??
    company.probabilidad ??
    company.score_oportunidad;

  if (typeof explicit === "number" && !Number.isNaN(explicit)) {
    return Math.max(0, Math.min(100, explicit));
  }

  // Cálculo de respaldo cuando no hay score explícito: base + tamaño + entorno + crecimiento
  let score = 35;
  const employees = getEmployeeCount(company);
  if (employees >= 50) score += 30;
  else if (employees >= 15) score += 20;
  else if (employees >= 5) score += 10;

  const env = getEnvironment(company).toLowerCase();
  if (env.includes("windows") || env.includes("microsoft") || env.includes("365")) {
    score += 20;
  }
  if (env.includes("mac") || env.includes("apple")) {
    score += 10;
  }

  const growth = Number(company.crecimiento_ventas) || 0;
  if (growth > 10) score += 10;

  // Acota siempre el resultado entre 0 y 100
  return Math.max(0, Math.min(100, score));
}

// Convierte el score numérico (0-100) en una etiqueta comercial clara según los 5 tramos
export function getPriorityLabel(score) {
  if (score >= 81) return "Oportunidad muy alta";
  if (score >= 61) return "Oportunidad alta";
  if (score >= 41) return "Oportunidad media";
  if (score >= 21) return "Oportunidad baja";
  return "Oportunidad muy baja";
}

// Enriquece cada empresa con identificador único, score, prioridad y entorno legible
export function enrichCompanies(companies) {
  return companies.map((item, idx) => {
    const score = getOpportunityScore(item);
    return {
      ...item, // Mantiene intactos todos los campos originales del objeto
      _id: item.id || item.dominio || `${item.razon_social || "emp"}-${idx}`,
      _score: score,
      _priority: getPriorityLabel(score),
      _environment: getEnvironment(item),
    };
  });
}

// Agrupa las empresas por provincia para calcular oportunidad media, total y alta oportunidad
export function buildProvinceStats(enrichedCompanies) {
  const mapByProvince = new Map();

  for (const item of enrichedCompanies) {
    const prov = (item.provincia || "").trim();
    if (!prov) continue; // Ignora registros sin provincia

    if (!mapByProvince.has(prov)) {
      mapByProvince.set(prov, {
        name: prov,
        total: 0,
        sumScore: 0,
        highCount: 0,
      });
    }

    const entry = mapByProvince.get(prov);
    entry.total += 1; // Cuenta una empresa más en esa provincia
    entry.sumScore += item._score; // Suma su score al acumulado provincial
    if (item._score >= 61) entry.highCount += 1; // Suma si es de oportunidad alta o muy alta
  }

  // Devuelve el array con el formato que espera DashboardHeatmap
  return Array.from(mapByProvince.values()).map((entry) => ({
    name: entry.name,
    value: Math.round(entry.sumScore / entry.total),
    total: entry.total,
    highCount: entry.highCount,
  }));
}