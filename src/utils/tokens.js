const jwt = require('jsonwebtoken');
const crypto = require('crypto'); // core module
const env = require('../config/env');

const signAccessToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES });

const signRefreshToken = (user) =>
  jwt.sign({ id: user._id }, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES });

// Refresh tokens are stored hashed so a DB leak does not expose usable tokens
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = { signAccessToken, signRefreshToken, hashToken };
