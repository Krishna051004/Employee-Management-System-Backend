// src/controllers/employeeController.js
const Employee = require('../models/Employee');
const Task = require('../models/Task');
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
/**
 * Create employee (admin only)
 */
const createEmployee = async (req, res, next) => {
  try {
    const { name, email, position, resources, password } = req.body;
    if (!name || !email) return res.status(400).json({ success: false, message: 'Name and email required' });

    const exists = await Employee.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(409).json({ success: false, message: 'Employee already exists' });

    // generate temp password if none provided
    let tempPassword = password;
    if (!tempPassword) {
      tempPassword = crypto.randomBytes(4).toString('hex'); // 8 chars
    }

    // hash the password explicitly
    const saltRounds = 10;
    const hashed = await bcrypt.hash(tempPassword, saltRounds);

    const newEmp = await Employee.create({
      name,
      email: email.toLowerCase(),
      position,
      resources,
      password: hashed,       // store hashed password
      createdBy: req.user.id
    });

    // Prepare response without password
    const empObj = newEmp.toObject();
    delete empObj.password; // remove password before sending response

    // Return created employee (without password) + the temporary plain password for admin
    res.status(201).json({ success: true, data: empObj, tempPassword });

  } catch (err) {
    next(err);
  }
};

/**
 * List employees (public/protected as you want)
 */
const listEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find().sort({ createdAt: -1 });
    res.json({ success:true, data: employees });
  } catch (err) { next(err); }
};

/**
 * Get single employee + their tasks summary
 */
const getEmployee = async (req, res, next) => {
  try {
    const emp = await Employee.findById(req.params.id);
    if (!emp) return res.status(404).json({ success:false, message: 'Employee not found' });

    // also return tasks assigned to this employee
    const tasks = await Task.find({ assignedTo: emp._id }).sort({ createdAt: -1 });
    res.json({ success:true, data: { employee: emp, tasks } });
  } catch (err) { next(err); }
};

/**
 * Assign a task to employee (admin only)
 * - creates Task document with assignedTo = employeeId
 */
const assignTaskToEmployee = async (req, res, next) => {
  try {
    const employeeId = req.params.id;
    const { title, description, dueDate, resources } = req.body;

    const emp = await Employee.findById(employeeId);
    if (!emp) return res.status(404).json({ success:false, message: 'Employee not found' });

    const task = await Task.create({
      title,
      description,
      assignedTo: emp._id,
      assignedBy: req.user.id,
      dueDate,
      resources
    });

    res.status(201).json({ success:true, data: task });
  } catch (err) { next(err); }
};

const updateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;

    // validate id
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid employee id' });
    }

    const { name, position, resources, password } = req.body;

    const emp = await Employee.findById(id);
    if (!emp) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // prepare patch object
    const patch = {};
    if (typeof name === 'string' && name.trim() !== '') patch.name = name.trim();
    if (typeof position === 'string') patch.position = position;
    if (Array.isArray(resources)) {
      patch.resources = resources;
    } else if (typeof resources === 'string') {
      // accept comma-separated string as well
      patch.resources = resources
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean);
    }

    // if password provided -> hash it
    if (password && typeof password === 'string' && password.trim().length > 0) {
      const saltRounds = Number(process.env.SALT_ROUNDS) || 10;
      const hashed = await bcrypt.hash(password.trim(), saltRounds);
      patch.password = hashed;
    }

    // update and return new document
    const updated = await Employee.findByIdAndUpdate(id, patch, { new: true, runValidators: true }).lean();

    if (!updated) {
      return res.status(500).json({ success: false, message: 'Failed to update employee' });
    }

    // remove sensitive fields before sending
    if (updated.password) delete updated.password;

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};
const getEmployeeWithTasks = async (req, res, next) => {
  try {
    const { id } = req.params;
    // allow admin or the employee themselves
    if (!req.user) return res.status(401).json({ success:false, message:'Not authenticated' });
    if (!(req.user.role === 'admin' || String(req.user.id) === String(id) || String(req.user._id) === String(id))) {
      return res.status(403).json({ success:false, message:'Forbidden — you don’t have access.' });
    }

    const employee = await Employee.findById(id).lean();
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });

    const tasks = await Task.find({ $or: [{ assignedTo: id }, { 'assignedTo._id': id }] }).sort({ createdAt: -1 }).lean();
    if (employee.password) delete employee.password;

    res.json({ success: true, data: { employee, tasks } });
  } catch (err) {
    next(err);
  }
};


/**
 * Delete employee
 * DELETE /api/employees/:id
 *
 * Behaviour:
 *  - Unassigns tasks assigned to the employee (sets assignedTo -> null and status -> 'Not Started')
 *  - Deletes the employee document
 */// src/controllers/employeeController.js
const deleteEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid id' });
    }

    const employee = await Employee.findById(id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });

    // Unassign tasks that reference this employee.
    // Use the string id in queries — Mongoose will cast it to ObjectId for matching.
    await Task.updateMany(
      {
        $or: [
          { assignedTo: id },            // when assignedTo stores ObjectId reference
          { 'assignedTo._id': id }       // when assignedTo is a populated object
        ]
      },
      { $unset: { assignedTo: "" }, $set: { status: 'Not Started' } }
    );

    // Delete employee
    await Employee.findByIdAndDelete(id);

    res.json({ success: true, message: 'Employee deleted and tasks unassigned' });
  } catch (err) {
    next(err);
  }
};


module.exports = { createEmployee, listEmployees, getEmployee, assignTaskToEmployee, updateEmployee , deleteEmployee, getEmployeeWithTasks};
