const pool = require("../config/db_pgsql.js");
const queries = require("../sql/cache.queries.js");

const saveCache = async (data) => {
  try {
    await pool.query(queries.saveCache, [JSON.stringify(data)]);
  } catch (error) {
    throw error;
  }
};

const getCache = async () => {
  try {
    const result = await pool.query(queries.getCache);
    return result.rows[0];
  } catch (error) {
    throw error;
  }
};

module.exports = { saveCache, getCache };
