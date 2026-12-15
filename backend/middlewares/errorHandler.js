const errorHandler = (err, req, res, next) => {
  console.error(err);

  // Errores habituales de PostgreSQL
  if (err.code === '22P02') {
    return res.status(400).json({ error: 'Formato de parámetro o dato no válido' });
  }

  if (err.code === '23505') {
    return res.status(409).json({ error: 'El registro ya existe' });
  }

  if (err.code === '23503') {
    return res.status(400).json({ error: 'Referencia inválida (clave foránea inexistente)' });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message =
    statusCode === 500 && process.env.NODE_ENV === 'production'
      ? 'Error interno del servidor'
      : err.message || 'Error interno del servidor';

  return res.status(statusCode).json({ error: message });
};

module.exports = errorHandler;