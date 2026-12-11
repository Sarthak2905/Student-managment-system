// controllers/authController.js
const Admin = require('../models/Admin');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const generateToken = require('../utils/generateToken');
const { validateRegister, validateLogin } = require('../utils/validators');

// Shape of the admin object we send to the frontend (no password!)
const adminResponse = (admin) => ({
  _id: admin._id,
  name: admin.name,
  email: admin.email,
  createdAt: admin.createdAt,
});

// @route  POST /api/auth/register   (public, can be disabled with ALLOW_REGISTRATION=false)
exports.register = asyncHandler(async (req, res) => {
  if (process.env.ALLOW_REGISTRATION === 'false') {
    throw new ApiError(403, 'Registration is disabled. Please contact the administrator.');
  }
  const errors = validateRegister(req.body);
  if (Object.keys(errors).length) throw new ApiError(400, Object.values(errors)[0], errors);

  const { name, email, password } = req.body;
  const exists = await Admin.findOne({ email: email.toLowerCase() });
  if (exists) throw new ApiError(409, 'An admin with this email already exists', { email: 'Email already registered' });

  const admin = await Admin.create({ name, email, password });
  res.status(201).json({
    success: true,
    message: 'Registration successful',
    token: generateToken(admin._id),
    admin: adminResponse(admin),
  });
});

// @route  POST /api/auth/login   (public)
exports.login = asyncHandler(async (req, res) => {
  const errors = validateLogin(req.body);
  if (Object.keys(errors).length) throw new ApiError(400, Object.values(errors)[0], errors);

  const { email, password } = req.body;
  // password has select:false in the schema, so ask for it explicitly
  const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');
  if (!admin || !(await admin.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.json({
    success: true,
    message: 'Login successful',
    token: generateToken(admin._id),
    admin: adminResponse(admin),
  });
});

// @route  GET /api/auth/me   (protected)
exports.getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, admin: adminResponse(req.admin) });
});

// @route  PUT /api/auth/profile   (protected) - update name/email
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!/^\S+@\S+\.\S+$/.test(email || '')) errors.email = 'Please enter a valid email';
  if (Object.keys(errors).length) throw new ApiError(400, Object.values(errors)[0], errors);

  const taken = await Admin.findOne({ email: email.toLowerCase(), _id: { $ne: req.admin._id } });
  if (taken) throw new ApiError(409, 'Email is already used by another admin', { email: 'Email already in use' });

  req.admin.name = name.trim();
  req.admin.email = email;
  await req.admin.save();
  res.json({ success: true, message: 'Profile updated', admin: adminResponse(req.admin) });
});

// @route  PUT /api/auth/password   (protected) - change password
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new ApiError(400, 'Both current and new password are required');
  if (newPassword.length < 6) throw new ApiError(400, 'New password must be at least 6 characters', { newPassword: 'At least 6 characters' });

  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await admin.matchPassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect', { currentPassword: 'Incorrect password' });
  }
  admin.password = newPassword; // will be hashed by the pre-save hook
  await admin.save();
  res.json({ success: true, message: 'Password changed successfully' });
});
