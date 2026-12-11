// middleware/errorMiddleware.js
// Central place where every error is converted into a clean JSON response.

// 404 for unknown API routes
const notFound = (req, res, next) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Server error';
  let errors = err.errors && !err.name?.includes('ValidationError') ? err.errors : undefined;

  // Mongoose: invalid ObjectId (e.g. /api/students/abc)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${err.path}`;
  }

  // Mongoose: schema validation failed
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = {};
    Object.values(err.errors).forEach((e) => (errors[e.path] = e.message));
    message = Object.values(errors)[0] || 'Validation failed';
  }

  // MongoDB: duplicate unique field (email, code...)
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `A record with this ${field} already exists`;
    errors = { [field]: message };
  }

  // Multer: file too large
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'Image must be smaller than 2 MB';
  }

  // Malformed JSON body
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON in request body';
  }

  if (statusCode === 500) console.error('💥', err);

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && statusCode === 500 && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
