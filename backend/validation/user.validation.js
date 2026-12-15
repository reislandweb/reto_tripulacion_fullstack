const { body } = require("express-validator");

const loginValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("El correo electrónico es obligatorio")
    .isEmail()
    .withMessage("Introduce un correo electrónico válido")
    .normalizeEmail({
      gmail_remove_dots: false,
    }),

  body("password")
    .notEmpty()
    .withMessage("La contraseña es obligatoria")
    .isLength({ max: 128 })
    .withMessage("Contraseña no válida"),
];

const validateEmail = [
  body("email")
    .exists()
    .trim()
    .isEmail()
    .withMessage("El formato del correo electronico no es valido")
    .normalizeEmail(),
];

const validateUpdateUser = [
  body("username")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El nombre de usuario no puede estar vacío")
    .isLength({ min: 3, max: 30 })
    .withMessage("El nombre de usuario debe tener entre 3 y 30 caracteres")
    .matches(/^[a-zA-Z0-9._-]+$/)
    .withMessage(
      "El nombre de usuario solo puede contener letras, números, puntos, guiones y guiones bajos",
    ),
  body("email")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("El correo electrónico no puede estar vacío")
    .isEmail()
    .withMessage("El correo electrónico no tiene un formato válido")
    .normalizeEmail(),
  body("password")
    .optional()
    .isLength({ min: 8, max: 72 })
    .withMessage("La contraseña debe tener entre 8 y 72 caracteres")
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage(
      "La contraseña debe incluir al menos una mayúscula, una minúscula y un número",
    ),
  body("role")
    .not()
    .exists()
    .withMessage("No está permitido modificar el rol desde este endpoint"),
];

module.exports = {
  loginValidation,
  validateEmail,
  validateUpdateUser,
};
