const pool = require("../config/db_pgsql.js");
const queries = require("../sql/salesStatus.queries.js");

const getStatusByDomain = async (domain) => {
  const result = await pool.query(queries.getByDomain, [domain]);
  return result.rows[0];
};

const saveStatus = async (domain, status) => {
  const result = await pool.query(queries.saveStatus, [domain, status]);
  return result.rows[0];
};

module.exports = { getStatusByDomain, saveStatus };
