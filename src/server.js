// src/server.js
require('dotenv').config();

const express = require('express');
const morgan = require('morgan');
const cors = require('cors');


const authRoutes = require('./routes/authRoutes');
const connectDB = require('./config/db');
const errorHandler = require('./utils/errorHandler');
const employeeRoutes = require('./routes/employeeRoutes');
const taskRoutes = require('./routes/taskRoutes');


const app = express();

// Middleware
app.use(express.json({ limit: '10mb' })); // for JSON bodies
app.use(express.urlencoded({ extended: true }));
app.use(cors()); // configure origin later for production
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Basic health route
app.get('/api', (req, res) =>
  res.json({ success: true, message: 'API is running' })
);

// // Mount routers (add real router files next)
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/tasks', taskRoutes);
// Error handler (must be after routes)
app.use(errorHandler);

// Start server and DB connection
const PORT = process.env.PORT || 5001;
const MONGO_URI = process.env.MONGO_URI ;

const start = async () => {
  await connectDB(MONGO_URI);
  app.listen(PORT, () => {
    console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} on port ${PORT}`);
  });
};

start();

module.exports = app;
