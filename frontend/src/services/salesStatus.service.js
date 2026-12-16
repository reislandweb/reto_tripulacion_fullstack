import { apiRequest } from "./api.service";

// Lee el estado comercial de una empresa
const getSalesStatus = async (domain) => {
  return await apiRequest(`/sales-status/${encodeURIComponent(domain)}`, {
    method: "GET",
  });
};

// Guarda el estado comercial de una empresa
const updateSalesStatus = async (domain, status) => {
  return await apiRequest(`/sales-status/${encodeURIComponent(domain)}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
};

export default {
  getSalesStatus,
  updateSalesStatus,
};
