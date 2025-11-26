// src/controllers/taskController.js
const Task = require('../models/Task');

/**
 * Update task status (employee or admin)
 * req.body: { status }
 */
const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success:false, message: 'Task not found' });

    // optionally enforce only assigned employee or admin can change
    // if (req.user.role === 'employee' && task.assignedTo.toString() !== req.user.id) return res.status(403)...

    task.status = status;
    await task.save();
    res.json({ success:true, data: task });
  } catch (err) { next(err); }
};

/**
 * Add feedback to a task (employee)
 * req.body: { comment, status }
 */
const addFeedback = async (req, res, next) => {
  try {
    const { comment, status } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success:false, message: 'Task not found' });

    task.feedback.push({ by: req.user.id, comment, status });
    if (status) task.status = status; // optionally update task status
    await task.save();

    res.json({ success:true, data: task });
  } catch (err) { next(err); }
};

module.exports = { updateTaskStatus, addFeedback };
