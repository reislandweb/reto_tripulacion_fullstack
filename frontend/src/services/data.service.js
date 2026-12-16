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

  return await apiRequest(url, {
    method: "GET",
  });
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

  return await apiRequest(url, {
    method: "GET",
  });
};

const getDataMapaCalor = async (params = {}) => {
  const { producto } = params ?? {};

  const query = buildQueryString({
    producto,
  });

  const url = query ? `/data/mapa-calor?${query}` : "/data/mapa-calor";

  return await apiRequest(url, {
    method: "GET",
  });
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

  return await apiRequest(url, {
    method: "GET",
  });
};

// Origen: dominio de la empresa seleccionada.
// Fin: solicita GET /data/empresas/:dominio con el dominio codificado de forma segura.
const getDataEmpresasByDominio = async (dominio) => {
  const cleanDomain = String(dominio || "").trim();
  if (!cleanDomain) return null;

  return await apiRequest(
    `/data/empresas/${encodeURIComponent(cleanDomain)}`,
    { method: "GET" }
  );
};

const postDataPredecir = async (datos) => {
  return apiRequest("/data/predecir", {
    method: "POST",
    body: JSON.stringify(datos),
  });
};

export default {
  getDataPotenciales,
  getDataEmpresas,
  getDataMapaCalor,
  getDataAvisos,
  getDataEmpresasByDominio,
  postDataPredecir
};
