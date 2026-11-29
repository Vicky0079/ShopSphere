// Authentication + profile (Lectures 31, 33, 34, 35)
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signAccessToken, signRefreshToken, hashToken } = require('../utils/tokens');

// Issues a new access + refresh pair and stores the hash of the refresh token
const issueTokens = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await User.updateOne({ _id: user._id }, { refreshTokenHash: hashToken(refreshToken) });
  return { accessToken, refreshToken };
};

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone, address } = req.body;
  // Admins can never self-register; only customer/seller are allowed
  if (role && !['customer', 'seller'].includes(role)) throw new ApiError(403, 'Role must be customer or seller');
  const user = await User.create({ name, email, password, role, phone, address });
  const tokens = await issueTokens(user);
  res.status(201).json({ success: true, message: 'Registered successfully', data: { user, ...tokens } });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'Account is deactivated');
  const tokens = await issueTokens(user);
  res.json({ success: true, message: 'Login successful', data: { user, ...tokens } });
});

// Refresh-token rotation: old refresh token becomes invalid after use
exports.refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ApiError(400, 'refreshToken is required');
  const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
  const user = await User.findById(decoded.id).select('+refreshTokenHash');
  if (!user || !user.isActive || user.refreshTokenHash !== hashToken(refreshToken))
    throw new ApiError(401, 'Refresh token is invalid or has been revoked');
  const tokens = await issueTokens(user);
  res.json({ success: true, message: 'Token refreshed', data: tokens });
});

exports.logout = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $unset: { refreshTokenHash: 1 } });
  res.json({ success: true, message: 'Logged out successfully' });
});

exports.getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body; // whitelist: role/email/password cannot be changed here
  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  if (address !== undefined) req.user.address = address;
  await req.user.save();
  res.json({ success: true, message: 'Profile updated', data: req.user });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new ApiError(400, 'currentPassword and newPassword are required');
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) throw new ApiError(401, 'Current password is incorrect');
  user.password = newPassword;
  user.refreshTokenHash = undefined; // force re-login on other devices
  await user.save();
  res.json({ success: true, message: 'Password changed. Please log in again.' });
});
