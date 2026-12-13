const exprees = require("express");
const router = exprees.Router();

//YUSS
const verifyToken = require("../middlewares/verifyToken.js");

const {
  postCreateUser,
  getFindUser,
  putUpdateUser,
  removeUser,
  register,
  login,
  logoutUser,
  getCurrentUser,
} = require("../controller/user.controller.js");
const {
  signupValidation,
  loginValidation,
  validateEmail,
  validateUpdateUser,
} = require("../validation/user.validation.js");
const runValidation = require("../middlewares/runValidation.js");
const userMiddleware = require("../middlewares/user.middleware.js");
const loginLimiter = require("../middlewares/rateLimit.middleware.js");

// Descomentar cuando exista formulario de registro + panel admin
// router.post('/', postCreateUser);
// router.get('/', getFindUser);
// router.put('/', userMiddleware, validateUpdateUser, runValidation, putUpdateUser);
// router.delete('/:email', userMiddleware,validateEmail, runValidation, removeUser);
router.post("/signup", signupValidation, runValidation, register);

router.post("/login", loginLimiter, loginValidation, runValidation, login);
router.get("/logout", logoutUser);
// Comprueba el usuario autenticado mediante la cookie JWT
router.get("/me", userMiddleware, getCurrentUser);

//YUSS
router.get("/me", verifyToken, getCurrentUser);

module.exports = router;
