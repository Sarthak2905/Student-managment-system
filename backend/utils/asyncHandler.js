// utils/asyncHandler.js
// Wraps async route handlers so any thrown error goes to the error middleware.
// This saves us from writing try/catch in every controller.
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
