const { getData } = require("../services/data.service");

async function getCompaniesList(req, res) {
  try {
    const data = await getData();

    return res.json({ message: "successfully", result: data });
  } catch (error) {
    console.error("Error al obtener la lista de empresas:", error);
    return res.status(500).json({ message: "No se pudo obtener la lista de empresas" });
  }
}

module.exports = {
  getCompaniesList,
};
