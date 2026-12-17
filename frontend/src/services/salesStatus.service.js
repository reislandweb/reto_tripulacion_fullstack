import { apiRequest } from "./api.service";

// Lee el estado comercial de una empresa
const getSalesStatus = async (domain) => {
  try {
    return await apiRequest(`/sales-status/${encodeURIComponent(domain)}`, {
      method: "GET",
    });
  } catch (error) {
    throw new Error("No se pudo cargar el estado comercial", { cause: error });
  }
};

// Guarda el estado comercial de una empresa
const updateSalesStatus = async (domain, status) => {
  try {
    return await apiRequest(`/sales-status/${encodeURIComponent(domain)}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  } catch (error) {
    throw new Error("No se pudo guardar el estado comercial", { cause: error });
  }
};

export default {
  getSalesStatus,
  updateSalesStatus,
};
