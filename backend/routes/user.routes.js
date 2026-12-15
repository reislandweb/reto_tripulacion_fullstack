const exprees = require('express');
const router = exprees.Router();
const {
    postCreateUser,
    getFindUser,
    putUpdateUser,
    removeUser,
    register,
    login,
    logoutUser,
    getCurrentUser
} = require('../controller/user.controller.js');
const { signupValidation,
    loginValidation,
    validateEmail,
    validateUpdateUser
} = require('../validation/user.validation.js');
const runValidation = require('../middlewares/runValidation.js');
const userMiddleware = require('../middlewares/user.middleware.js');
const loginLimiter = require('../middlewares/rateLimit.middleware.js');
const role = require('../middlewares/role.middleware.js');

// Descomentar cuando exista formulario de registro + panel admin
// router.post('/', postCreateUser);
// router.get('/', getFindUser);
// router.put('/', userMiddleware, validateUpdateUser, runValidation, putUpdateUser);
// router.delete('/:email', userMiddleware,validateEmail, runValidation, removeUser);
router.post('/signup', signupValidation, runValidation, register);


router.post('/login', loginLimiter, role, loginValidation, runValidation, login);
router.get('/logout', logoutUser);
// Comprueba el usuario autenticado mediante la cookie JWT
router.get('/me', userMiddleware, getCurrentUser);



module.exports = router;