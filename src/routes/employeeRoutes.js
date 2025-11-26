// src/routes/employeeRoutes.js
const express = require('express');
const router = express.Router();
const { verifyToken, requireAdmin , requireAdminOrSelf} = require('../middlewares/authMiddleware');
const controller = require('../controllers/employeeController');

const { getEmployeeWithTasks, deleteEmployee } = require('../controllers/employeeController');
const { updateEmployee } = require('../controllers/employeeController'); 

const requireAuth = (req, res, next) => next();


// list employees (public or protected)
router.get('/', verifyToken, requireAdmin, controller.listEmployees);

// create employee (admin)
router.post('/', verifyToken, requireAdmin, controller.createEmployee);

// get single employee
router.get('/:id', verifyToken, requireAdmin, controller.getEmployee);

// assign task to employee (admin)
router.post('/:id/assign-task',verifyToken , controller.assignTaskToEmployee);
router.get('/tasks/:id',verifyToken, requireAdminOrSelf, getEmployeeWithTasks);

// PUT (update) — if not already present
router.put('/:id', verifyToken, requireAdmin, updateEmployee);

// DELETE employee
router.delete('/:id', verifyToken, requireAdmin, deleteEmployee);

module.exports = router;
