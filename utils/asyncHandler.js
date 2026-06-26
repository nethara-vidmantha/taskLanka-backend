// Wraps async controller functions so we don't need try/catch in every controller
// Usage: router.get('/route', asyncHandler(async (req, res) => { ... }))
const asyncHandler = (fn) => {
  return function asyncHandlerWrapper(req, res, next) {
    return Promise.resolve(fn(req, res, next)).catch((err) => {
      if (typeof next === 'function') {
        next(err);
      } else {
        console.error('next is not a function! err:', err);
        res.status(500).json({ success: false, message: err.message });
      }
    });
  };
};

export default asyncHandler;