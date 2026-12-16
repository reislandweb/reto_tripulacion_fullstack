const { fetchFromApi } = require("../services/data.service.js");

async function getDataEmpresas(req, res) {
  res.json(await fetchFromApi("empresas", req.query));
}

async function getDataEmpresasByDominio(req, res) {
  const dominio = req.params.dominio
  console.log(dominio);
  
  res.json(await fetchFromApi(`empresas/${dominio}`));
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
