// middleware/authMiddleware.js
// Protects routes: only requests with a valid JWT can continue.
// The frontend sends the token in the header:  Authorization: Bearer <token>
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Not authorized, no token provided');
  }

  const token = header.split(' ')[1];
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new ApiError(401, 'Not authorized, token is invalid or expired');
  }

  const admin = await Admin.findById(decoded.id);
  if (!admin) throw new ApiError(401, 'Not authorized, admin no longer exists');

  req.admin = admin; // make the logged-in admin available to controllers
  next();
});

module.exports = { protect };
