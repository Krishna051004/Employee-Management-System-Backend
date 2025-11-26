// src/routes/taskRoutes.js
const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middlewares/authMiddleware');
const taskController = require('../controllers/taskController');

// employee updates status or admin can too
router.put('/:id/status', verifyToken, taskController.updateTaskStatus);

// employee adds feedback
router.post('/:id/feedback', verifyToken, taskController.addFeedback);

// optional: list tasks (admin)
const Task = require('../models/Task');
router.get('/', verifyToken, async (req, res, next) => {
  try {
    // if admin -> all tasks, if employee -> only theirs
    // inside the GET /api/tasks handler
if (req.user.role === 'admin') {
  const tasks = await Task.find().sort({ createdAt: -1 });
  return res.json({ success:true, data: tasks });
}
    const tasks = await Task.find({ assignedTo: req.user.id }).sort({ createdAt: -1 });
    res.json({ success:true, data: tasks });
  } catch (err) { next(err); }
});

module.exports = router;
