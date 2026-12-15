const express = require("express");
const router = express.Router();
const { getCompaniesList } = require("../controller/companies.controller.js");
const verifyToken = require("../middlewares/verifyToken.js");
 

router.get("/list", verifyToken, getCompaniesList);

module.exports = router;
