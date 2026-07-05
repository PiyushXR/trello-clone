const { Server } = require('socket.io');
const env = require('../config/env');
const { verifyAccessToken } = require('../utils/tokenUtils');
const User = require('../models/User');
const Board = require('../models/Board');
const Workspace = require('../models/Workspace');
const { SOCKET_EVENTS } = require('../constants');
const registerTaskSocketHandlers = require('./task.socket');
const logger = require('../utils/logger');

/**
 * Verifies the connecting user is actually a member of the workspace
 * that owns this board before letting their socket join the board's
 * room — otherwise any authenticated user could guess a board ID and
 * eavesdrop on another team's real-time task updates.
 */
const canAccessBoard = async (userId, boardId) => {
  const board = await Board.findById(boardId).select('workspaceId').lean();
  if (!board) return false;

  const workspace = await Workspace.findOne({
    _id: board.workspaceId,
    $or: [{ owner: userId }, { 'members.user': userId }],
  })
    .select('_id')
    .lean();

  return Boolean(workspace);
};

/**
 * Initializes Socket.io on top of the given HTTP server, authenticates
 * each connecting socket via its JWT access token, and wires up
 * event handlers.
 *
 * @param {import('http').Server} httpServer
 * @returns {import('socket.io').Server}
 */
const initSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      credentials: true,
    },
  });

  // Authenticate every socket connection using the JWT access token
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.split(' ')[1];

      if (!token) return next(new Error('Authentication required'));

      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.id);

      if (!user || !user.isActive) return next(new Error('User not found or inactive'));

      socket.user = user;
      return next();
    } catch (error) {
      return next(new Error('Authentication failed'));
    }
  });

  io.on(SOCKET_EVENTS.CONNECTION, (socket) => {
    logger.info(`[SOCKET] User connected: ${socket.user._id} (socket ${socket.id})`);

    // Join a personal room so we can push targeted notifications
    socket.join(`user:${socket.user._id.toString()}`);

    socket.on(SOCKET_EVENTS.JOIN_BOARD, async (boardId) => {
      try {
        const allowed = await canAccessBoard(socket.user._id, boardId);
        if (!allowed) {
          logger.warn(
            `[SOCKET] User ${socket.user._id} denied access to board room ${boardId}`
          );
          return;
        }
        socket.join(`board:${boardId}`);
      } catch (error) {
        logger.error(`[SOCKET] Error joining board room ${boardId}: ${error.message}`);
      }
    });

    socket.on(SOCKET_EVENTS.LEAVE_BOARD, (boardId) => {
      socket.leave(`board:${boardId}`);
    });

    registerTaskSocketHandlers(io, socket);

    socket.on(SOCKET_EVENTS.DISCONNECT, () => {
      logger.info(`[SOCKET] User disconnected: ${socket.user._id} (socket ${socket.id})`);
    });
  });

  return io;
};

module.exports = initSocket;
