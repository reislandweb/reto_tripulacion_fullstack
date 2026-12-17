const queries = {
  // Lee el estado de una empresa por su dominio.
  getByDomain: `
    SELECT domain, status, updated_at FROM sales_status WHERE domain = $1
  `,
  // Guarda el estado. Si el dominio ya tenía uno, lo sustituye.
  saveStatus: `
    INSERT INTO sales_status (domain, status, updated_at)
    VALUES ($1, $2, NOW())
    ON CONFLICT (domain) DO UPDATE
    SET status = EXCLUDED.status, updated_at = NOW()
    RETURNING domain, status, updated_at
  `,
};

module.exports = queries;
