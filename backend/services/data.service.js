const { getCompaniesWithDetails } = require("../models/company.model.js");

// Única puerta de entrada a los datos que consume el listado de compañías.
const getData = async () => ({
  companies: await getCompaniesWithDetails(),
  isFallback: false,
  updatedAt: new Date().toISOString(),
});

module.exports = { getData };
