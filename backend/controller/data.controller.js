const { fetchFromApi } = require("../services/data.service.js");
const { validateDomain } = require("../helpers/validDomain.js")

async function getDataEmpresas(req, res, next) {
  try {
    return res.json(await fetchFromApi("empresas", req.query));
  } catch (error) {
    return next(error);
  }
}

async function getDataEmpresasByDominio(req, res, next) {
  try {
    const dominio = validateDomain(req.params.dominio);
  if (dominio === null) {
      return res.status(400).send("Dominio inválido");
    }
    return res.json(await fetchFromApi(`empresas/${encodeURIComponent(dominio)}`));
  } catch (error) {
    return next(error);
  }
}

async function getDataPotenciales(req, res, next) {
  try {
    return res.json(await fetchFromApi("potenciales", req.query));
  } catch (error) {
    return next(error);
  }
}

async function getDataMapaCalor(req, res, next) {
  try {
    return res.json(await fetchFromApi("mapa-calor", req.query));
  } catch (error) {
    return next(error);
  }
}

async function getDataAvisos(req, res, next) {
  try {
    return res.json(await fetchFromApi("avisos", req.query));
  } catch (error) {
    return next(error);
  }
}

async function postDataPredecir(req, res, next) {
  try {
    return res.json(await fetchFromApi("predecir", {}, { method: "POST", body: req.body }));
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDataEmpresas,
  getDataEmpresasByDominio,
  getDataPotenciales,
  getDataMapaCalor,
  getDataAvisos,
  postDataPredecir,
};
