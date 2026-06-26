import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendError } from '../utils/apiResponse.js';

// Protect routes — verifies JWT from Authorization header
const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return sendError(res, 401, 'Not authorized. No token provided.');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Attach the user to the request (without password)
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return sendError(res, 401, 'User belonging to this token no longer exists.');
    }

    next();
  } catch (err) {
    return sendError(res, 401, 'Not authorized. Token invalid or expired.');
  }
});

// Role-based access control
// Usage: router.get('/admin-only', protect, authorize('admin'), handler)
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `Access denied. This route is for: ${roles.join(', ')}`
      );
    }
    next();
  };
};

export default { protect, authorize };