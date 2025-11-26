// src/controllers/authController.js
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Employee = require('../models/Employee');

const createToken = (payload) => {
  const secret = process.env.JWT_SECRET || 'dev_jwt_secret';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(payload, secret, { expiresIn });
};

// POST /api/auth/admin/login
const adminLogin = async (req, res, next) => {
  try {
    console.log('adminLogin called with body:', req.body);  // <<-- add this
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await admin.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = createToken({ id: admin._id, role: admin.role, email: admin.email });

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};
const employeeLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success:false, message: 'Email and password required' });

    const employee = await Employee.findOne({ email: email.toLowerCase() });
    if (!employee) return res.status(401).json({ success:false, message: 'Invalid credentials' });

    const isMatch = await employee.matchPassword(password);
    if (!isMatch) return res.status(401).json({ success:false, message: 'Invalid credentials' });

    const token = createToken({ id: employee._id, role: employee.role, email: employee.email });

    res.json({
      success: true,
      data: {
        token,
        user: {
          id: employee._id,
          name: employee.name,
          email: employee.email,
          role: employee.role
        }
      }
    });
  } catch (err) { next(err); }
};


module.exports = { adminLogin , employeeLogin};
