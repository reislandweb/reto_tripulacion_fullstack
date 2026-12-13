const queries = {
  // Guarda la respuesta. Si ya había una, la sustituye.
  saveCache: `
    INSERT INTO cache (id, data, updated_at)
    VALUES (1, $1, NOW())
    ON CONFLICT (id) DO UPDATE
    SET data = EXCLUDED.data, updated_at = NOW()
  `,
  // Lee la última respuesta guardada.
  getCache: `
    SELECT data, updated_at FROM cache WHERE id = 1
  `,
};

module.exports = queries;
