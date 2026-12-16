const { fetchFromApi } = require("../services/data.service.js");
const { validateDomain } = require("../helpers/validDomain.js")

async function getDataEmpresas(req, res) {
  res.json(await fetchFromApi("empresas", req.query));
}

async function getDataEmpresasByDominio(req, res) {
  const dominio = validateDomain(req.params.dominio)
  if (dominio === null) {
    res.status(500).send("Dominio inválido")
  }
  res.json(await fetchFromApi(`empresas/${encodeURIComponent(dominio)}`));
}

async function getDataPotenciales(req, res) {
  res.json(await fetchFromApi("potenciales", req.query));
}

async function getDataMapaCalor(req, res) {
  res.json(await fetchFromApi("mapa-calor", req.query));
}

async function getDataAvisos(req, res) {
  res.json(await fetchFromApi("avisos", req.query));
}

async function postDataPredecir(req, res) {
  res.json(await fetchFromApi("predecir", {}, { method: "POST", body: req.body }))
}

module.exports = {
  getDataEmpresas,
  getDataEmpresasByDominio,
  getDataPotenciales,
  getDataMapaCalor,
  getDataAvisos,
  postDataPredecir,
};
