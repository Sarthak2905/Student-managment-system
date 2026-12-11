// routes/studentRoutes.js
// All student routes are protected (admin must be logged in).
const express = require('express');
const {
  createStudent, getStudents, getStudent, updateStudent, deleteStudent,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect); // apply auth to every route below

router.route('/')
  .post(upload.single('profileImage'), createStudent)
  .get(getStudents);

router.route('/:id')
  .get(validateObjectId, getStudent)
  .put(validateObjectId, upload.single('profileImage'), updateStudent)
  .delete(validateObjectId, deleteStudent);

module.exports = router;
