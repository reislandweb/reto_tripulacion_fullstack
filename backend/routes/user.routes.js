const exprees = require('express');
const router = exprees.Router();

//YUSS
const verifyToken = require("../middlewares/verifyToken.js");
const { getCurrentUser } = require("../controller/user.controller.js");

const {
    postCreateUser,
    getFindUser,
    putUpdateUser,
    removeUser,
    register,
    login,
    logoutUser
} = require('../controller/user.controller.js');
const { signupValidation,
    loginValidation,
    validateEmail,
    validateUpdateUser
} = require('../validation/user.validation.js');
const runValidation = require('../middlewares/runValidation.js');
const userMiddleware = require('../middlewares/user.middleware.js');

router.post('/', postCreateUser);
router.get('/', getFindUser);
router.put('/', userMiddleware, validateUpdateUser, runValidation, putUpdateUser);
router.delete('/:email', userMiddleware,validateEmail, runValidation, removeUser);

router.post('/signup', signupValidation, runValidation, register);
router.post('/login', loginValidation, runValidation, login);
router.get('/logout', logoutUser);

//YUSS
router.get("/me", verifyToken, getCurrentUser);


module.exports = router;