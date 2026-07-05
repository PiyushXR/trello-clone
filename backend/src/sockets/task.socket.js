const { SOCKET_EVENTS } = require('../constants');

/**
 * Registers task/board-related real-time event handlers for a single
 * connected socket. Most CRUD-driven events (task created/updated/moved)
 * are emitted directly from the REST controllers after a successful
 * database write — this file handles purely ephemeral, socket-native
 * events like typing indicators and cursor/presence broadcasts.
 *
 * @param {import('socket.io').Server} io
 * @param {import('socket.io').Socket} socket
 */
const registerTaskSocketHandlers = (io, socket) => {
  socket.on('task:typing', ({ boardId, taskId }) => {
    socket.to(`board:${boardId}`).emit('task:typing', {
      taskId,
      user: { id: socket.user._id, name: socket.user.name },
    });
  });

  socket.on('task:stop_typing', ({ boardId, taskId }) => {
    socket.to(`board:${boardId}`).emit('task:stop_typing', {
      taskId,
      user: { id: socket.user._id, name: socket.user.name },
    });
  });

  socket.on('board:presence', ({ boardId }) => {
    socket.to(`board:${boardId}`).emit('board:presence', {
      user: { id: socket.user._id, name: socket.user.name, avatar: socket.user.avatar },
      status: 'online',
    });
  });

  socket.on(SOCKET_EVENTS.DISCONNECT, () => {
    // Presence cleanup could be extended here with a Redis-backed
    // adapter to track multi-device/multi-tab presence accurately.
  });
};

module.exports = registerTaskSocketHandlers;
