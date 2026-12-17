const ALLOWED_ROLES = ["admin", "sales"];
const role = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: "No autenticado",
    });
  }

  if (!ALLOWED_ROLES.includes(req.user.role)) {
    return res.status(401).json({
      message: "Correo electrónico o contraseña incorrectos",
    });
  }

  return next();
};

module.exports = role;
