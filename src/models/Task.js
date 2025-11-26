// src/models/Task.js
const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
  by: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  comment: { type: String },
  status: { type: String, enum: ['Not Started','In Progress','Completed'], default: 'Not Started' },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  dueDate: { type: Date },
  status: { type: String, enum: ['Not Started','In Progress','Completed'], default: 'Not Started' },
  feedback: [FeedbackSchema],
  resources: [{ type: String }], // any files/links/resources assigned with task
}, { timestamps: true });

module.exports = mongoose.model('Task', TaskSchema);
