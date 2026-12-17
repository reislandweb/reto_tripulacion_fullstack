const pool = require("../config/db_pgsql.js");
const queries = require("../sql/company.queries.js");

const getCompaniesWithDetails = async () => {
  try {
    const result = await pool.query(queries.getCompaniesWithDetails);

    return result.rows.map(({ empresa, ...relatedData }) => ({
      ...empresa,
      ...relatedData,
    }));
  } catch (error) {
    throw error;
  }
};

module.exports = { getCompaniesWithDetails };
