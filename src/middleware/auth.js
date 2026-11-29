// Authentication (JWT) + Authorization (RBAC) middleware (Lectures 31-32, 34, 36-37)
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// protect: verifies the access token and attaches req.user
exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) throw new ApiError(401, 'Not authenticated: token missing');
  const decoded = jwt.verify(header.split(' ')[1], env.JWT_ACCESS_SECRET);
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw new ApiError(401, 'User no longer exists or is deactivated');
  req.user = user;
  next();
});

// authorize: role-based access control, e.g. authorize('admin', 'seller')
exports.authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return next(new ApiError(403, `Role '${req.user.role}' is not allowed to access this resource`));
  next();
};
