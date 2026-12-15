const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

/**
 * Validate Bearer JWT from the Authorization header and attach the user to req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required: missing Bearer token', 401));
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return next(new AppError('Authentication required: empty token', 401));
    }

    if (!process.env.JWT_SECRET) {
      return next(new AppError('Server configuration error: JWT_SECRET missing', 500));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return next(new AppError('User associated with this token no longer exists', 401));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
};


const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Authentication required', 401));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(new AppError('Forbidden: insufficient permissions for this action', 403));
  }

  return next();
};

module.exports = { protect, authorizeRoles };
