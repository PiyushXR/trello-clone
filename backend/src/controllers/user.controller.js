const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const httpStatus = require('../constants/httpStatus');
const userService = require('../services/user.service');

const getProfile = asyncHandler(async (req, res) => {
  new ApiResponse(httpStatus.OK, 'Profile fetched', { user: req.user }).send(res);
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body);
  new ApiResponse(httpStatus.OK, 'Profile updated successfully', { user }).send(res);
});

const searchUsers = asyncHandler(async (req, res) => {
  const { email } = req.query;
  const users = await userService.searchUsersByEmail(email || '');
  new ApiResponse(httpStatus.OK, 'Users fetched', { users }).send(res);
});

const deactivateAccount = asyncHandler(async (req, res) => {
  await userService.deactivateAccount(req.user._id);
  new ApiResponse(httpStatus.OK, 'Account deactivated successfully').send(res);
});

const listUsers = asyncHandler(async (req, res) => {
  const data = await userService.listUsers(req.query);
  new ApiResponse(httpStatus.OK, 'Users fetched', data).send(res);
});

const changeUserRole = asyncHandler(async (req, res) => {
  const user = await userService.changeUserRole(req.params.id, req.body.role);
  new ApiResponse(httpStatus.OK, 'User role updated successfully', { user }).send(res);
});

module.exports = {
  getProfile,
  updateProfile,
  searchUsers,
  deactivateAccount,
  listUsers,
  changeUserRole,
};
