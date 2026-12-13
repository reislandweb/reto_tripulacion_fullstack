const queries = {
  // Guarda la respuesta. Si ya había una, la sustituye.
  saveCache: `
    INSERT INTO cache (id, data, updated_at)
    VALUES (1, $1, NOW())
    ON CONFLICT (id) DO UPDATE
    SET data = EXCLUDED.data, updated_at = NOW()
  `,
};

module.exports = queries;
