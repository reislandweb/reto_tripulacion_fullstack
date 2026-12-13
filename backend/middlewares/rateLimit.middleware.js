const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // máximo 10 peticiones por ventana por IP
  standardHeaders: true, // devuelve cabeceras RateLimit-* modernas
  legacyHeaders: false, // desactiva cabeceras X-RateLimit-* antiguas
  message: {
    message: 'Demasiados intentos de inicio de sesión. Inténtalo de nuevo en 15 minutos.'
  }
});

module.exports =  loginLimiter 