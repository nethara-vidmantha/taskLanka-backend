import { sendError } from "../utils/apiResponse.js";

// Role-based access control middleware
export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // req.user must be set by protect middleware first
    if (!req.user) {
      return sendError(res, 401, "Not authorized. User not found.");
    }

    // check role
    if (!roles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `Access denied. Required role: ${roles.join(", ")}`
      );
    }

    next();
  };
};