// src/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { adminLogin } = require('../controllers/authController');
const { employeeLogin } = require('../controllers/authController');

// Admin login
router.post('/admin/login', adminLogin);
router.post('/employee/login', employeeLogin);

module.exports = router;
