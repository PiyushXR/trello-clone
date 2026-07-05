const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const httpStatus = require('../constants/httpStatus');
const boardService = require('../services/board.service');

const createBoard = asyncHandler(async (req, res) => {
  const board = await boardService.createBoard(req.user._id, req.body);
  new ApiResponse(httpStatus.CREATED, 'Board created successfully', { board }).send(res);
});

const getWorkspaceBoards = asyncHandler(async (req, res) => {
  const data = await boardService.getWorkspaceBoards(req.params.workspaceId, req.user._id, req.query);
  new ApiResponse(httpStatus.OK, 'Boards fetched', data).send(res);
});

const getBoard = asyncHandler(async (req, res) => {
  const board = await boardService.getBoardById(req.params.id, req.user._id);
  new ApiResponse(httpStatus.OK, 'Board fetched', { board }).send(res);
});

const getBoardFullDetails = asyncHandler(async (req, res) => {
  const data = await boardService.getBoardFullDetails(req.params.id, req.user._id);
  new ApiResponse(httpStatus.OK, 'Board details fetched', data).send(res);
});

const updateBoard = asyncHandler(async (req, res) => {
  const board = await boardService.updateBoard(req.params.id, req.user._id, req.body);
  new ApiResponse(httpStatus.OK, 'Board updated successfully', { board }).send(res);
});

const deleteBoard = asyncHandler(async (req, res) => {
  await boardService.deleteBoard(req.params.id, req.user._id);
  new ApiResponse(httpStatus.OK, 'Board deleted successfully').send(res);
});

const addBoardMember = asyncHandler(async (req, res) => {
  const board = await boardService.addBoardMember(req.params.id, req.user._id, req.body.email);
  new ApiResponse(httpStatus.OK, 'Member added to board successfully', { board }).send(res);
});

module.exports = {
  createBoard,
  getWorkspaceBoards,
  getBoard,
  getBoardFullDetails,
  updateBoard,
  deleteBoard,
  addBoardMember,
};
