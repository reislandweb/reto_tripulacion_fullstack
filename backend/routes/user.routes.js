const exprees = require('express');
const router = exprees.Router();

const {
    postCreateUser,
    getFindUser
} = require('../controller/user.controller.js');

router.post('/', postCreateUser);
router.get('/', getFindUser);


module.exports = router;