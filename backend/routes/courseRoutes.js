// routes/courseRoutes.js
const express = require('express');
const { createCourse, getCourses, updateCourse, deleteCourse } = require('../controllers/courseController');
const { protect } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();
router.use(protect);

router.route('/').post(createCourse).get(getCourses);
router.route('/:id').put(validateObjectId, updateCourse).delete(validateObjectId, deleteCourse);

module.exports = router;
