const role = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'No autenticado'
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      error: 'Acceso denegado: se requiere rol de administrador'
    });
  }
  if (req.user.role !== 'sales') {
    return res.status(403).json({
      error: 'Acceso denegado: se requiere rol de sales'
    });
  }

  return next();
};

module.exports = role;