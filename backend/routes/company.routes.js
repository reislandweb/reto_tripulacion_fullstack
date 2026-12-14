const express = require("express");
const router = express.Router();
const { getCompaniesList } = require("../controller/companies.controller.js");

router.get("/list", getCompaniesList);

module.exports = router;
