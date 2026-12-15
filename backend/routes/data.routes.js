const express = require("express");
const router = express.Router();
const verifyToken = require("../middlewares/verifyToken.js");

const {
    getDataEmpresas,
    getDataEmpresasByDominio,
    getDataPotenciales,
    getDataMapaCalor,
    getDataAvisos,
    getDataHealth,
    postDataPredecir
} = require("../controller/data.controller.js")

router.use(verifyToken) // Hace de middleware para todas las rutas

router.get("/empresas", getDataEmpresas);
router.get("/empresas/:dominio", getDataEmpresasByDominio);
router.get("/potenciales", getDataPotenciales);
router.get("/mapa-calor", getDataMapaCalor);
router.get("/avisos", getDataAvisos);
router.get("/health", getDataHealth);
router.post("/predecir", postDataPredecir);


module.exports = router;