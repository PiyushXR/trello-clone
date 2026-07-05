const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const httpStatus = require('../constants/httpStatus');
const workspaceService = require('../services/workspace.service');

const createWorkspace = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.createWorkspace(req.user._id, req.body);
  new ApiResponse(httpStatus.CREATED, 'Workspace created successfully', { workspace }).send(res);
});

const getMyWorkspaces = asyncHandler(async (req, res) => {
  const data = await workspaceService.getUserWorkspaces(req.user._id, req.query);
  new ApiResponse(httpStatus.OK, 'Workspaces fetched', data).send(res);
});

const getWorkspace = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.getWorkspaceById(req.params.id, req.user._id);
  new ApiResponse(httpStatus.OK, 'Workspace fetched', { workspace }).send(res);
});

const updateWorkspace = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.updateWorkspace(req.params.id, req.user._id, req.body);
  new ApiResponse(httpStatus.OK, 'Workspace updated successfully', { workspace }).send(res);
});

const deleteWorkspace = asyncHandler(async (req, res) => {
  await workspaceService.deleteWorkspace(req.params.id, req.user._id);
  new ApiResponse(httpStatus.OK, 'Workspace deleted successfully').send(res);
});

const addMember = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.addMember(req.params.id, req.user._id, req.body);
  new ApiResponse(httpStatus.OK, 'Member added successfully', { workspace }).send(res);
});

const removeMember = asyncHandler(async (req, res) => {
  const workspace = await workspaceService.removeMember(
    req.params.id,
    req.user._id,
    req.params.memberId
  );
  new ApiResponse(httpStatus.OK, 'Member removed successfully', { workspace }).send(res);
});

module.exports = {
  createWorkspace,
  getMyWorkspaces,
  getWorkspace,
  updateWorkspace,
  deleteWorkspace,
  addMember,
  removeMember,
};
