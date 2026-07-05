const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const httpStatus = require('../constants/httpStatus');
const taskService = require('../services/task.service');
const { SOCKET_EVENTS } = require('../constants');

const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user._id, req.body, req.io);

  req.io?.to(`board:${req.body.boardId}`).emit(SOCKET_EVENTS.TASK_CREATED, task);

  new ApiResponse(httpStatus.CREATED, 'Task created successfully', { task }).send(res);
});

const getColumnTasks = asyncHandler(async (req, res) => {
  const tasks = await taskService.getColumnTasks(req.params.columnId, req.user._id);
  new ApiResponse(httpStatus.OK, 'Tasks fetched', { tasks }).send(res);
});

const searchBoardTasks = asyncHandler(async (req, res) => {
  const data = await taskService.searchBoardTasks(req.params.boardId, req.user._id, req.query);
  new ApiResponse(httpStatus.OK, 'Tasks fetched', data).send(res);
});

const getTask = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user._id);
  new ApiResponse(httpStatus.OK, 'Task fetched', { task }).send(res);
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.user._id, req.body, req.io);

  req.io?.to(`board:${task.boardId}`).emit(SOCKET_EVENTS.TASK_UPDATED, task);

  new ApiResponse(httpStatus.OK, 'Task updated successfully', { task }).send(res);
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await taskService.deleteTask(req.params.id, req.user._id);

  req.io
    ?.to(`board:${task.boardId}`)
    .emit(SOCKET_EVENTS.TASK_DELETED, { id: task._id, columnId: task.columnId });

  new ApiResponse(httpStatus.OK, 'Task deleted successfully').send(res);
});

const moveTask = asyncHandler(async (req, res) => {
  const task = await taskService.moveTask(req.params.id, req.user._id, req.body);

  req.io?.to(`board:${task.boardId}`).emit(SOCKET_EVENTS.TASK_MOVED, {
    task,
    sourceColumnId: req.body.sourceColumnId,
    destinationColumnId: req.body.destinationColumnId,
  });

  new ApiResponse(httpStatus.OK, 'Task moved successfully', { task }).send(res);
});

const addComment = asyncHandler(async (req, res) => {
  const comment = await taskService.addComment(req.params.id, req.user._id, req.body.text, req.io);

  const task = await taskService.getTaskById(req.params.id, req.user._id);
  req.io?.to(`board:${task.boardId}`).emit('task:comment_added', { taskId: task._id, comment });

  new ApiResponse(httpStatus.CREATED, 'Comment added successfully', { comment }).send(res);
});

const deleteComment = asyncHandler(async (req, res) => {
  const task = await taskService.deleteComment(req.params.id, req.params.commentId, req.user._id);

  req.io
    ?.to(`board:${task.boardId}`)
    .emit('task:comment_deleted', { taskId: task._id, commentId: req.params.commentId });

  new ApiResponse(httpStatus.OK, 'Comment deleted successfully').send(res);
});

const reorderTasks = asyncHandler(async (req, res) => {
  const tasks = await taskService.reorderTasks(req.user._id, req.body);
  new ApiResponse(httpStatus.OK, 'Tasks reordered successfully', { tasks }).send(res);
});

module.exports = {
  createTask,
  getColumnTasks,
  searchBoardTasks,
  getTask,
  updateTask,
  deleteTask,
  moveTask,
  addComment,
  deleteComment,
  reorderTasks,
};
