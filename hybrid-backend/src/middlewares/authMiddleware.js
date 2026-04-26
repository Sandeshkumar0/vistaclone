const jwt = require('jsonwebtoken');
const { asyncHandler } = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');

const requireAuth = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    throw httpError('Authentication token is required.', 401);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: decoded.userId,
      userId: decoded.userId,
      role: decoded.role,
    };
    next();
  } catch {
    throw httpError('Invalid or expired token.', 401);
  }
});

function requireRoles(allowedRoles = []) {
  return asyncHandler(async (req, res, next) => {
    if (!allowedRoles.length) {
      return next();
    }

    if (!req.user) {
      throw httpError('Authentication is required.', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw httpError('You do not have permission to access this resource.', 403);
    }

    next();
  });
}

module.exports = {
  requireAuth,
  requireRoles,
};
