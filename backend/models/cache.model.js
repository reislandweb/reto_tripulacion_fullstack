const pool = require("../config/db_pgsql.js");
const queries = require("../sql/cache.queries.js");

const saveCache = async (data) => {
  await pool.query(queries.saveCache, [JSON.stringify(data)]);
};

const getCache = async () => {
  const result = await pool.query(queries.getCache);
  return result.rows[0];
};

module.exports = { saveCache, getCache };
