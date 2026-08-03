const express = require('express');
const router = express.Router();
const { registerDoctor, login } = require('../../controller/doctor/doctor.controller');

// Public routes
router.post('/register', registerDoctor);
router.post('/login', login);

module.exports = router;