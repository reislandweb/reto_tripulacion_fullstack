const pool = require("../config/db_pgsql.js");
const queries = require("../sql/cache.queries.js");

const saveCache = async (data) => {
  await pool.query(queries.saveCache, [JSON.stringify(data)]);
};

module.exports = { saveCache };
