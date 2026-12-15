const ALLOWED_ROLES = ['admin', 'sales'];
const role = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'No autenticado'
    });
  }

  if (!ALLOWED_ROLES.includes(req.user.role)) {
    return res.status(403).json({
      error: 'Acceso denegado: se requiere rol de administrador o comercial'
    });
  }

  return next();
};

module.exports = role;