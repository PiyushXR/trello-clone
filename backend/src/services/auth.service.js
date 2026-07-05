const env = require('../config/env');
const User = require('../models/User');
const RefreshToken = require('../models/RefreshToken');
const ApiError = require('../utils/ApiError');
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  generateSecureToken,
  hashToken,
} = require('../utils/tokenUtils');
const sendEmail = require('../utils/sendEmail');
const { passwordResetTemplate, welcomeTemplate } = require('../utils/emailTemplates');

const REFRESH_TOKEN_TTL_MS = env.JWT_REFRESH_COOKIE_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000;

/**
 * Issues a new access/refresh token pair for a user and persists the
 * hashed refresh token so it can be revoked or rotated later.
 */
const issueTokens = async (user, meta = {}) => {
  const accessToken = generateAccessToken({ id: user._id.toString(), role: user.role });
  const refreshToken = generateRefreshToken({ id: user._id.toString() });

  await RefreshToken.create({
    user: user._id,
    tokenHash: hashToken(refreshToken),
    userAgent: meta.userAgent || '',
    ip: meta.ip || '',
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
  });

  return { accessToken, refreshToken };
};

const registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const user = await User.create({ name, email, password });

  // Fire-and-forget welcome email; do not block registration on email failure
  sendEmail({
    to: user.email,
    subject: 'Welcome to Trello Clone',
    html: welcomeTemplate(user.name),
  }).catch(() => {});

  return user;
};

const loginUser = async ({ email, password }, meta = {}) => {
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (!user.isActive) {
    throw ApiError.forbidden('This account has been deactivated');
  }

  const tokens = await issueTokens(user, meta);
  user.password = undefined;

  return { user, ...tokens };
};

/**
 * Rotates a refresh token: validates the incoming token, revokes it,
 * and issues a brand-new access/refresh pair. This limits the blast
 * radius if a refresh token is ever stolen.
 */
const refreshTokens = async (incomingRefreshToken, meta = {}) => {
  if (!incomingRefreshToken) {
    throw ApiError.unauthorized('Refresh token missing');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingRefreshToken);
  } catch (error) {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const tokenHash = hashToken(incomingRefreshToken);
  const storedToken = await RefreshToken.findOne({ tokenHash, user: decoded.id });

  if (!storedToken || storedToken.revoked || storedToken.expiresAt < new Date()) {
    throw ApiError.unauthorized('Refresh token is invalid or has been revoked');
  }

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    throw ApiError.unauthorized('User no longer exists or is inactive');
  }

  // Revoke the old token (rotation) and issue a new pair
  storedToken.revoked = true;
  await storedToken.save();

  const tokens = await issueTokens(user, meta);
  return { user, ...tokens };
};

const logoutUser = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) return;
  const tokenHash = hashToken(incomingRefreshToken);
  await RefreshToken.updateOne({ tokenHash }, { $set: { revoked: true } });
};

const logoutAllDevices = async (userId) => {
  await RefreshToken.updateMany({ user: userId, revoked: false }, { $set: { revoked: true } });
};

const forgotPassword = async (email, getResetUrl) => {
  const user = await User.findOne({ email });

  // Always respond generically to avoid leaking which emails are registered
  if (!user) return;

  const { rawToken, hashedToken } = generateSecureToken();
  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  await user.save({ validateBeforeSave: false });

  const resetUrl = getResetUrl(rawToken);

  try {
    await sendEmail({
      to: user.email,
      subject: 'Your password reset link (valid for 10 minutes)',
      html: passwordResetTemplate(user.name, resetUrl),
    });
  } catch (error) {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });
    throw ApiError.internal('There was an error sending the password reset email. Please try again later.');
  }
};

const resetPassword = async (rawToken, newPassword) => {
  const hashedToken = hashToken(rawToken);

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) {
    throw ApiError.badRequest('Password reset token is invalid or has expired');
  }

  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  // Invalidate all existing sessions for security
  await logoutAllDevices(user._id);

  return user;
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select('+password');
  if (!user) throw ApiError.notFound('User not found');

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw ApiError.badRequest('Current password is incorrect');

  user.password = newPassword;
  await user.save();

  await logoutAllDevices(user._id);

  return user;
};

module.exports = {
  issueTokens,
  registerUser,
  loginUser,
  refreshTokens,
  logoutUser,
  logoutAllDevices,
  forgotPassword,
  resetPassword,
  changePassword,
  REFRESH_TOKEN_TTL_MS,
};
