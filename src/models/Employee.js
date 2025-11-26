// src/models/Employee.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const EmployeeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  position: { type: String, default: '' },
  role: { type: String, enum: ['employee'], default: 'employee' },
  resources: [{ type: String }],
  password: { type: String, required: true, minlength: 6 }, // store hashed password
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
}, { timestamps: true });

/**
 * Compare plain password with stored hashed password.
 * Uses bcrypt.compare and returns a Promise<boolean>.
 */
EmployeeSchema.methods.matchPassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

module.exports = mongoose.model('Employee', EmployeeSchema);
