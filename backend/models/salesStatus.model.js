const pool = require("../config/db_pgsql.js");
const queries = require("../sql/salesStatus.queries.js");

const getStatusByDomain = async (domain) => {
  try {
    const result = await pool.query(queries.getByDomain, [domain]);
    return result.rows[0];
  } catch (error) {
    throw error;
  }
};

const saveStatus = async (domain, status) => {
  try {
    const result = await pool.query(queries.saveStatus, [domain, status]);
    return result.rows[0];
  } catch (error) {
    throw error;
  }
};

module.exports = { getStatusByDomain, saveStatus };
