const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const httpStatus = require('../constants/httpStatus');
const { COOKIE_NAMES } = require('../constants');
const env = require('../config/env');
const authService = require('../services/auth.service');

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: authService.REFRESH_TOKEN_TTL_MS,
  path: '/api/v1/auth',
};

const getRequestMeta = (req) => ({
  userAgent: req.headers['user-agent'] || '',
  ip: req.ip,
});

const setRefreshCookie = (res, refreshToken) => {
  res.cookie(COOKIE_NAMES.REFRESH_TOKEN, refreshToken, REFRESH_COOKIE_OPTIONS);
};

const clearRefreshCookie = (res) => {
  res.clearCookie(COOKIE_NAMES.REFRESH_TOKEN, { path: '/api/v1/auth' });
};

const register = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);
  new ApiResponse(httpStatus.CREATED, 'Account created successfully', { user }).send(res);
});

const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(
    req.body,
    getRequestMeta(req)
  );

  setRefreshCookie(res, refreshToken);

  new ApiResponse(httpStatus.OK, 'Login successful', { user, accessToken }).send(res);
});

const refresh = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.[COOKIE_NAMES.REFRESH_TOKEN];

  const { user, accessToken, refreshToken } = await authService.refreshTokens(
    incomingToken,
    getRequestMeta(req)
  );

  setRefreshCookie(res, refreshToken);

  new ApiResponse(httpStatus.OK, 'Token refreshed successfully', { user, accessToken }).send(res);
});

const logout = asyncHandler(async (req, res) => {
  const incomingToken = req.cookies?.[COOKIE_NAMES.REFRESH_TOKEN];
  await authService.logoutUser(incomingToken);
  clearRefreshCookie(res);
  new ApiResponse(httpStatus.OK, 'Logged out successfully').send(res);
});

const logoutAll = asyncHandler(async (req, res) => {
  await authService.logoutAllDevices(req.user._id);
  clearRefreshCookie(res);
  new ApiResponse(httpStatus.OK, 'Logged out from all devices').send(res);
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const getResetUrl = (rawToken) => `${env.CLIENT_URL}/reset-password/${rawToken}`;

  await authService.forgotPassword(email, getResetUrl);

  new ApiResponse(
    httpStatus.OK,
    'If an account with that email exists, a password reset link has been sent.'
  ).send(res);
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  await authService.resetPassword(token, password);

  new ApiResponse(httpStatus.OK, 'Password reset successful. Please log in again.').send(res);
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  await authService.changePassword(req.user._id, currentPassword, newPassword);

  clearRefreshCookie(res);
  new ApiResponse(httpStatus.OK, 'Password changed successfully. Please log in again.').send(res);
});

const getMe = asyncHandler(async (req, res) => {
  new ApiResponse(httpStatus.OK, 'Current user fetched', { user: req.user }).send(res);
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  logoutAll,
  forgotPassword,
  resetPassword,
  changePassword,
  getMe,
};
