const mongoose = require('mongoose');
const env = require('../config/env');
const logger = require('../utils/logger');

mongoose.set('strictQuery', true);

/**
 * Establishes the connection to MongoDB.
 * Exits the process on failure since the app cannot function without a DB.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.MONGO_URI, {
      autoIndex: env.NODE_ENV !== 'production',
    });

    logger.info(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);

    return conn;
  } catch (error) {
    logger.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
  logger.error(`MongoDB error: ${err.message}`);
});

module.exports = connectDB;
