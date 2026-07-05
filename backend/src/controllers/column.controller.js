const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const httpStatus = require('../constants/httpStatus');
const columnService = require('../services/column.service');
const { SOCKET_EVENTS } = require('../constants');

const createColumn = asyncHandler(async (req, res) => {
  const column = await columnService.createColumn(req.user._id, req.body);

  req.io?.to(`board:${req.body.boardId}`).emit(SOCKET_EVENTS.COLUMN_CREATED, column);

  new ApiResponse(httpStatus.CREATED, 'Column created successfully', { column }).send(res);
});

const getBoardColumns = asyncHandler(async (req, res) => {
  const columns = await columnService.getBoardColumns(req.params.boardId, req.user._id);
  new ApiResponse(httpStatus.OK, 'Columns fetched', { columns }).send(res);
});

const updateColumn = asyncHandler(async (req, res) => {
  const column = await columnService.updateColumn(req.params.id, req.user._id, req.body);

  req.io?.to(`board:${column.boardId}`).emit(SOCKET_EVENTS.COLUMN_UPDATED, column);

  new ApiResponse(httpStatus.OK, 'Column updated successfully', { column }).send(res);
});

const deleteColumn = asyncHandler(async (req, res) => {
  const column = await columnService.deleteColumn(req.params.id, req.user._id);

  req.io?.to(`board:${column.boardId}`).emit(SOCKET_EVENTS.COLUMN_DELETED, { id: column._id });

  new ApiResponse(httpStatus.OK, 'Column deleted successfully').send(res);
});

const reorderColumns = asyncHandler(async (req, res) => {
  const columns = await columnService.reorderColumns(req.user._id, req.body);

  req.io?.to(`board:${req.body.boardId}`).emit('column:reordered', columns);

  new ApiResponse(httpStatus.OK, 'Columns reordered successfully', { columns }).send(res);
});

module.exports = {
  createColumn,
  getBoardColumns,
  updateColumn,
  deleteColumn,
  reorderColumns,
};
