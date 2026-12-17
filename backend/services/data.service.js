// const { getCompaniesWithDetails } = require("../models/company.model.js");
// const { saveCache, getCache } = require("../models/cache.model.js");

const TIMEOUT_MS = 5000;

const fetchFromApi = async (endpoint, params = {}, options = {}) => {
  try {
    const baseUrl = process.env.DATA_API_URL.replace(/\/$/, "");
    const url = new URL(`${baseUrl}/${endpoint}`);

    for (const [key, value] of Object.entries(params ?? {})) {
    if (value == null || value === "") continue;

    // Express puede representar claves repetidas como arrays.
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item != null && item !== "") {
        url.searchParams.append(key, item);
      }
    }
    }

    const fetchOptions = {
    method: options.method ?? "GET",
    headers: {
      Authorization: `Bearer ${process.env.DATA_API_TOKEN}`,
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    };

    if (options.body !== undefined) {
    fetchOptions.headers["Content-Type"] = "application/json";
    fetchOptions.body = JSON.stringify(options.body);
    }

    const response = await fetch(url, fetchOptions);

    if (!response.ok) {
      const error = new Error(`status ${response.status}`);
      error.status = response.status;
      throw error;
    }

    return await response.json();
  } catch (error) {
    if (error.status) throw error;
    throw new Error("Error al consultar la API de datos", { cause: error });
  }
};

// // Única puerta de entrada a los datos de Data (D-02)
// const getData = async () => {
//   try {
//     const data = await fetchFromApi();
//     saveCache(data).catch((err) => console.error("Cache error:", err.message));
//     return { data, isFallback: false, updatedAt: new Date().toISOString() };
//   } catch (err) {
//     console.error("Data API error:", err.message);
//     const cache = await getCache().catch((err) =>
//       console.error("Cache error:", err.message),
//     );
//     if (cache) {
//       return {
//         data: cache.data,
//         isFallback: true,
//         updatedAt: cache.updated_at.toISOString(),
//       };
//     } return {
//     companies: await getCompaniesWithDetails(),
//     isFallback: false,
//     updatedAt: new Date().toISOString()
//     }
//   }
// };

// module.exports = { getData };


module.exports = { fetchFromApi };














