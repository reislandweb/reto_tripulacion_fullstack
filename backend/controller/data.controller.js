const { fetchFromApi } = require("../services/data.service.js")


async function getDataEmpresas(req, res) {
  res.json(await fetchFromApi("empresas"))
}

async function getDataEmpresasByDominio(req, res) {
    const dominio = req.params.dominio
  res.json(await fetchFromApi(`empresas/${dominio}`)) ;
}

async function getDataPotenciales(req, res) {
  res.json(await fetchFromApi("potenciales")) 
}

async function getDataMapaCalor(req, res) {
    console.log("mostrar mapa calor");
    
  res.json(await fetchFromApi("mapa-calor")) 
}

async function getDataAvisos(req, res) {
  res.json(await fetchFromApi("avisos")) 
}

async function getDataHealth(req, res) {
  res.json(await fetchFromApi("health")) 
}

async function postDataPredecir(req, res) {
  res.json(await fetchFromApi("predecir")) 
}

module.exports = {
    getDataEmpresas,
    getDataEmpresasByDominio,
    getDataPotenciales,
    getDataMapaCalor,
    getDataAvisos,
    getDataHealth,
    postDataPredecir
}