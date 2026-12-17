const express = require("express");
const router = express.Router();

const verifyToken = require("../middlewares/verifyToken.js");
const { login, logoutUser, getCurrentUser } = require("../controller/user.controller.js");
const { loginValidation } = require("../validation/user.validation.js");
const runValidation = require("../middlewares/runValidation.js");
const loginLimiter = require("../middlewares/rateLimit.middleware.js");

// Descomentar cuando exista formulario de registro + panel admin
// (y protegerlas con verifyToken + requireRole("admin"))
// router.post('/', postCreateUser);
// router.get('/', getFindUser);
// router.put('/', putUpdateUser);
// router.delete('/:email', removeUser);
// router.post("/signup", signupValidation, runValidation, register);

router.post("/login", loginLimiter, loginValidation, runValidation, login);
router.post("/logout", logoutUser);
router.get("/me", verifyToken, getCurrentUser, );

module.exports = router;
