const queries = {
  // Cada relación se agrega por separado para evitar multiplicar filas entre tablas 1:N.
  getCompaniesWithDetails: `
    SELECT
      to_jsonb(e) AS empresa,
      CASE WHEN s.dominio IS NULL THEN NULL ELSE to_jsonb(s) - 'dominio' END AS senales,
      COALESCE((
        SELECT jsonb_agg(to_jsonb(p) - 'dominio' ORDER BY p.calculado_en DESC, p.producto)
        FROM puntuaciones p
        WHERE p.dominio = e.dominio
      ), '[]'::jsonb) AS puntuaciones,
      COALESCE((
        SELECT jsonb_agg(to_jsonb(r) - 'dominio' ORDER BY r.calculado_en DESC)
        FROM recomendaciones r
        WHERE r.dominio = e.dominio
      ), '[]'::jsonb) AS recomendaciones,
      COALESCE((
        SELECT jsonb_agg(to_jsonb(a) - 'dominio' ORDER BY a.fecha DESC, a.id)
        FROM avisos a
        WHERE a.dominio = e.dominio
      ), '[]'::jsonb) AS avisos,
      COALESCE((
        SELECT jsonb_agg(to_jsonb(ll) - 'dominio' ORDER BY ll.fecha DESC, ll.id)
        FROM resultados_llamadas ll
        WHERE ll.dominio = e.dominio
      ), '[]'::jsonb) AS resultados_llamadas
    FROM empresas e
    LEFT JOIN senales s ON s.dominio = e.dominio
    ORDER BY e.razon_social
  `,
};

module.exports = queries;
