const {
  getStatusByDomain,
  saveStatus,
} = require("../models/salesStatus.model.js");

async function getSalesStatus(req, res) {
  try {
    const row = await getStatusByDomain(req.params.domain);
    // Si no hay fila, la empresa aún no se ha trabajado: está "por llamar"
    return res.json({
      domain: req.params.domain,
      status: row ? row.status : "to_call",
    });
  } catch (error) {
    console.error("Error al leer el estado comercial:", error);
    return res.status(500).json({ message: "No se pudo obtener el estado" });
  }
}

async function updateSalesStatus(req, res) {
  try {
    const row = await saveStatus(req.params.domain, req.body.status);
    return res.json(row);
  } catch (error) {
    console.error("Error al guardar el estado comercial:", error);
    return res.status(500).json({ message: "No se pudo guardar el estado" });
  }
}

module.exports = { getSalesStatus, updateSalesStatus };
