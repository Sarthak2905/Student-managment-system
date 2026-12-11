// app.js
// Creates and configures the Express app (kept separate from server.js
// so the app can be imported in tests without starting the server).
const express = require('express');
const cors = require('cors');
const path = require('path');

const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// ---------- Global middleware ----------
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json({ limit: '1mb' }));          // parse JSON bodies
app.use(express.urlencoded({ extended: true }));  // parse form bodies

// Serve uploaded profile images: GET /uploads/<file>
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---------- Health check ----------
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Student Management API is running 🚀' });
});

// ---------- API routes ----------
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/departments', require('./routes/departmentRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// ---------- Error handling (must be last) ----------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
