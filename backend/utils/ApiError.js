// utils/ApiError.js
// Custom error with an HTTP status code. Throw it from controllers:
//   throw new ApiError(404, 'Student not found');
class ApiError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.statusCode = statusCode;
    if (errors) this.errors = errors; // optional field-level errors
  }
}

module.exports = ApiError;
