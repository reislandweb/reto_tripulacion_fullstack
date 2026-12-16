const express = require("express");
const router = express.Router();

const verifyToken = require("../middlewares/verifyToken.js");
const role = require("../middlewares/role.middleware.js");
const runValidation = require("../middlewares/runValidation.js");
const {
  domainValidation,
  statusValidation,
} = require("../validation/salesStatus.validation.js");
const {
  getSalesStatus,
  updateSalesStatus,
} = require("../controller/salesStatus.controller.js");

// Todas las rutas exigen sesión y rol admin o sales
router.use(verifyToken, role);

router.get("/:domain", domainValidation, runValidation, getSalesStatus);
router.put("/:domain", statusValidation, runValidation, updateSalesStatus);

module.exports = router;
