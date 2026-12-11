// middleware/validateObjectId.js
// Returns 400 if :id in the URL is not a valid MongoDB ObjectId.
const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new ApiError(400, 'Invalid ID format'));
  }
  next();
};

module.exports = validateObjectId;
