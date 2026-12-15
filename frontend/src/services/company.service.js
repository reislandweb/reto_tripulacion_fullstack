import { apiRequest } from "./api.service";

async function getCompaniesList() {
  try {
    const res = await apiRequest("/company/list");

    const { companies, updatedAt } = res.result;

    return {
      companies,
      updatedAt,
    };
  } catch (error) {
    throw new Error("No se pudo cargar la lista de empresas", { cause: error });
  }
}

export default {
  getCompaniesList,
};
