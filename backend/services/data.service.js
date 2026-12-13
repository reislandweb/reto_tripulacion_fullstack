const mockData = require("./datosFicticios.json");

const TIMEOUT_MS = 5000;

const fetchFromApi = async () => {
  const response = await fetch(process.env.DATA_API_URL, {
    headers: { Authorization: `Bearer ${process.env.DATA_API_TOKEN}` },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
  return response.json();
};

// Única puerta de entrada a los datos de Data (D-02)
const getData = async () => {
  try {
    const data = await fetchFromApi();
    return { data, isFallback: false, updatedAt: new Date().toISOString() };
  } catch (err) {
    console.error("Data API error:", err.message);
    return {
      data: mockData,
      isFallback: true,
      updatedAt: mockData.recomendaciones[0].calculado_en,
    };
  }
};

module.exports = { getData };
