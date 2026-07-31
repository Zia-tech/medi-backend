const express = require('express');
const { registerUser, login } = require('../../controller/user/auth.controller');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', login);

module.exports = router;