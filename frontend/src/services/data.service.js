import { apiRequest } from "./api.service";
import { buildQueryString } from "../utils/queryParams";

const getDataPotenciales = async (params = {}) => {
  const { producto, provincia, sector, segmento, nota_min, limit, offset } = params ?? {};
  const query = buildQueryString({
    producto,
    provincia,
    sector,
    segmento,
    nota_min,
    limit,
    offset,
  });

  const url = query ? `/data/potenciales?${query}` : "/data/potenciales";

  try {
    return await apiRequest(url, { method: "GET" });
  } catch (error) {
    throw new Error("No se pudieron cargar los potenciales", { cause: error });
  }
};

const getDataEmpresas = async (params = {}) => {
  const { provincia, sector, estado, limit, offset } = params ?? {};

  const query = buildQueryString({
    provincia,
    sector,
    estado,
    limit,
    offset,
  });

  const url = query ? `/data/empresas?${query}` : "/data/empresas";

  try {
    return await apiRequest(url, { method: "GET" });
  } catch (error) {
    throw new Error("No se pudieron cargar las empresas", { cause: error });
  }
};

const getDataMapaCalor = async (params = {}) => {
  const { producto } = params ?? {};

  const query = buildQueryString({
    producto,
  });

  const url = query ? `/data/mapa-calor?${query}` : "/data/mapa-calor";

  try {
    return await apiRequest(url, { method: "GET" });
  } catch (error) {
    throw new Error("No se pudo cargar el mapa de calor", { cause: error });
  }
};

const getDataAvisos = async (params = {}) => {
  const { desde, tipo, limit, offset } = params ?? {};

  const query = buildQueryString({
    desde,
    tipo,
    limit,
    offset
  });

  const url = query ? `/data/avisos?${query}` : "/data/avisos";

  try {
    return await apiRequest(url, { method: "GET" });
  } catch (error) {
    throw new Error("No se pudieron cargar los avisos", { cause: error });
  }
};

// Origen: dominio de la empresa seleccionada.
// Fin: solicita GET /data/empresas/:dominio con el dominio codificado de forma segura.
const getDataEmpresasByDominio = async (dominio) => {
  const cleanDomain = String(dominio || "").trim();
  if (!cleanDomain) return null;

  try {
    return await apiRequest(
      `/data/empresas/${encodeURIComponent(cleanDomain)}`,
      { method: "GET" }
    );
  } catch (error) {
    throw new Error(`No se pudo cargar la empresa ${cleanDomain}`, { cause: error });
  }
};

const postDataPredecir = async (datos) => {
  try {
    return await apiRequest("/data/predecir", {
      method: "POST",
      body: JSON.stringify(datos),
    });
  } catch (error) {
    throw new Error("No se pudo calcular la predicción", { cause: error });
  }
};

export default {
  getDataPotenciales,
  getDataEmpresas,
  getDataMapaCalor,
  getDataAvisos,
  getDataEmpresasByDominio,
  postDataPredecir
};
