import { apiRequest } from "./api.service";

async function getCompaniesList() {
  const res = await apiRequest("/company/list");

  const { companies, updatedAt } = res.result;

  return {
    companies,
    updatedAt,
  };
}

export default {
  getCompaniesList,
};
