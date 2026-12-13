const mockData = require("./datosFicticios.json");

// Única puerta de entrada a los datos de Data (D-02)
const getData = async () => {
  return {
    data: mockData,
    isFallback: true,
    updatedAt: mockData.recomendaciones[0].calculado_en,
  };
};

module.exports = { getData };
