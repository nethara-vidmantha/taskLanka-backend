// Sends a consistent JSON response format across all routes
// Success: { success: true, message, data }
// Error:   { success: false, message, errors? }

const sendSuccess = (res, statusCode = 200, message = 'Success', data = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

const sendError = (res, statusCode = 500, message = 'Server error', errors = null) => {
  const response = { success: false, message };
  if (errors) response.errors = errors;
  return res.status(statusCode).json(response);
};

export default { sendSuccess, sendError };