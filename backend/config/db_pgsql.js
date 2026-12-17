const { Pool } = require('pg');
require('dotenv').config();


const pool = new Pool({
    host: process.env.PG_HOST,
    port: process.env.PG_PORT,
    database: process.env.PG_DATABASE,
    user: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    ssl: { rejectUnauthorized: true },
    connectionTimeoutMillis: 5000
});

const prueba = async () => {
    let client;
    try {
        client = await pool.connect();
        const result = await client.query("SELECT NOW()");
        console.log("Conectado a la BBDD de PostgreSQL: " + result.rows[0].now);
    } catch (error) {
        throw error;
    } finally {
        client?.release();
    }
}

prueba().catch((err) => console.error("Database error:", err));
pool.on("error", (err) => console.error("Database error:", err.message));

module.exports = pool;
