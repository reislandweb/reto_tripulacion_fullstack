const { getCompaniesWithDetails } = require("../models/company.model.js");
const { saveCache, getCache } = require("../models/cache.model.js");

const TIMEOUT_MS = 5000;

const fetchFromApi = async () => {
  const response = await fetch(process.env.DATA_API_URL, {
    headers: { Authorization: `Bearer ${process.env.DATA_API_TOKEN}` },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data.empresas)) throw new Error("unexpected format");
  return data;
};

// Única puerta de entrada a los datos de Data (D-02)
const getData = async () => {
  try {
    const data = await fetchFromApi();
    saveCache(data).catch((err) => console.error("Cache error:", err.message));
    return { data, isFallback: false, updatedAt: new Date().toISOString() };
  } catch (err) {
    console.error("Data API error:", err.message);
    const cache = await getCache().catch((err) =>
      console.error("Cache error:", err.message),
    );
    if (cache) {
      return {
        data: cache.data,
        isFallback: true,
        updatedAt: cache.updated_at.toISOString(),
      };
    } return {
    companies: await getCompaniesWithDetails(),
    isFallback: false,
    updatedAt: new Date().toISOString()
    }
  }
};

module.exports = { getData };














