const { param, body } = require("express-validator");
const { validateDomain } = require("../helpers/validDomain.js");

const STATUSES = ["to_call", "follow_up", "interested", "sold", "discarded"];

// El dominio de la URL tiene que ser un dominio válido
const domainValidation = [
  param("domain")
    .trim()
    .toLowerCase()
    .custom((value) => validateDomain(value) !== null)
    .withMessage("Dominio no válido"),
];

// Para guardar, además, el estado tiene que ser uno de los permitidos
const statusValidation = [
  ...domainValidation,
  body("status").isIn(STATUSES).withMessage("Estado no válido"),
];

module.exports = { domainValidation, statusValidation };
