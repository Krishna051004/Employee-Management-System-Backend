// src/config/db.js
const mongoose = require('mongoose');

const connectDB = async (mongoUri) => {
  try {
    // For modern mongoose versions, let mongoose use its defaults.
    // Pass only options you actually need (e.g., authSource, ssl, etc.)
    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message || err);
    // exit if the initial connection fails
    process.exit(1);
  }

  // graceful shutdown
  const gracefulShutdown = (signal) => {
    console.log(`\n⚠️  Received ${signal}. Closing MongoDB connection...`);
    mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
};

module.exports = connectDB;
