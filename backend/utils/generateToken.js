// utils/generateToken.js
const jwt = require('jsonwebtoken');

// Creates a signed JWT that contains the admin id
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

module.exports = generateToken;
