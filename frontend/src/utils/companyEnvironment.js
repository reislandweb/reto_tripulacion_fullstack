// src/utils/companyEnvironment.js
// Origen: objetos empresa, recomendacion, senales y puntuaciones del backend.
// Fin: extrae y normaliza el entorno tecnológico real (ej. "m365" -> "Microsoft 365").

// const PROVIDER_MAP = {
//   m365: "Microsoft 365",
//   office365: "Microsoft 365",
//   microsoft365: "Microsoft 365",
//   google: "Google Workspace",
//   gsuite: "Google Workspace",
//   workspace: "Google Workspace",
// };

// Origen: texto crudo de proveedor o motivo de puntuación.
// Fin: devuelve etiqueta limpia ("Microsoft 365", "Windows", "Mac", "Google Workspace", etc.).
function normalizeEnvironmentText(raw = "") {
  const clean = String(raw || "").trim();
  if (!clean) return "";

  const lower = clean.toLowerCase();
//   if (PROVIDER_MAP[lower]) return PROVIDER_MAP[lower];

  if (
    lower.includes("m365") ||
    lower.includes("microsoft 365") ||
    lower.includes("office 365") ||
    lower.includes("teams") ||
    lower.includes("intune")
  ) {
    return "Microsoft 365";
  }
  if (
    lower.includes("google") ||
    lower.includes("workspace") ||
    lower.includes("gsuite")
  ) {
    return "Google Workspace";
  }
  if (lower.includes("windows") || /\bwin\b/.test(lower)) return "Windows";
  if (lower.includes("mac") || lower.includes("apple")) return "Mac";
  if (lower.includes("linux")) return "Linux";

  return clean;
}

// Origen: uno o varios objetos de empresa (listado o ficha detalle con senales/puntuaciones).
// Fin: devuelve el entorno detectado o "No especificado" si el endpoint aún no lo incluye.
export function resolveCompanyEnvironment(...sources) {
  for (const src of sources) {
    if (!src || typeof src !== "object") continue;

    const provider =
      src.senales?.proveedor_correo ||
      src.proveedor_correo ||
      src.entorno ||
      src.sistema_operativo;

    const normalizedProvider = normalizeEnvironmentText(provider);
    if (normalizedProvider) return normalizedProvider;

    if (Array.isArray(src.puntuaciones)) {
      for (const item of src.puntuaciones) {
        if (!Array.isArray(item?.motivos)) continue;
        for (const motivo of item.motivos) {
          const fromMotivo = normalizeEnvironmentText(motivo);
          if (fromMotivo && fromMotivo !== String(motivo).trim()) {
            return fromMotivo;
          }
        }
      }
    }
  }

  return "No especificado";
}