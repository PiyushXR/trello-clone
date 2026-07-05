const http = require('http');
const mongoose = require('mongoose');
const app = require('./app');
const env = require('./config/env');
const connectDB = require('./database/connection');
const initSocket = require('./sockets');
const logger = require('./utils/logger');
const { scheduleDueDateReminderJob } = require('./jobs/dueDateReminder.job');

let server;
let io;

const startServer = async () => {
  // 1. Connect to MongoDB before accepting any traffic
  await connectDB();

  // 2. Create the raw HTTP server (needed so Socket.io can share the port)
  const httpServer = http.createServer(app);

  // 3. Attach Socket.io and expose it to Express via app.set('io', ...)
  io = initSocket(httpServer);
  app.set('io', io);

  // 4. Schedule background jobs now that both the DB and socket server are ready
  scheduleDueDateReminderJob(io);

  // 5. Start listening
  server = httpServer.listen(env.PORT, () => {
    logger.info(`Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
  });
};

// ----------------------------------------------------------------------
// Graceful shutdown: allow in-flight requests to finish, close the
// Socket.io server, and close the MongoDB connection before exiting.
// Crucial for zero-downtime deploys and container orchestration
// (Render, Kubernetes, ECS all send SIGTERM before killing a process).
// ----------------------------------------------------------------------
const gracefulShutdown = (signal) => {
  logger.info(`Received ${signal}. Shutting down gracefully...`);

  if (!server) {
    process.exit(0);
    return;
  }

  server.close(async () => {
    logger.info('HTTP server closed.');

    try {
      if (io) io.close();
      await mongoose.connection.close(false);
      logger.info('MongoDB connection closed.');
      process.exit(0);
    } catch (error) {
      logger.error(`Error during shutdown: ${error.message}`);
      process.exit(1);
    }
  });

  // Force-exit if shutdown takes too long (e.g. a socket refuses to close)
  setTimeout(() => {
    logger.error('Forcing shutdown after timeout.');
    process.exit(1);
  }, 10000).unref();
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Catch unhandled promise rejections and uncaught exceptions so the
// process doesn't crash silently or leave the app in a broken state.
process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled Rejection: ${reason instanceof Error ? reason.stack : reason}`);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

process.on('uncaughtException', (error) => {
  logger.error(`Uncaught Exception: ${error.stack}`);
  // Uncaught exceptions leave the process in an undefined state —
  // exit immediately rather than attempting a graceful HTTP drain.
  process.exit(1);
});

startServer();
