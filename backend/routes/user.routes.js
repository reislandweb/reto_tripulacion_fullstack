const exprees = require('express');
const router = exprees.Router();

const {
    postCreateUser,
    getFindUser,
    putUpdateUser,
    removeUser,
    register,
    login,
    logoutUser
} = require('../controller/user.controller.js');

router.post('/', postCreateUser);
router.get('/', getFindUser);
router.put('/', putUpdateUser);
router.delete('/:email', removeUser);

router.post('/signup', register);
router.post('/login', login);
router.get('/logout', logoutUser);



module.exports = router;