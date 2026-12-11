// controllers/courseController.js
const Course = require('../models/Course');
const Department = require('../models/Department');
const Student = require('../models/Student');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { validateCourse } = require('../utils/validators');

const pick = ({ name, code, duration, department, description }) => ({ name, code, duration, department, description });

// @route  POST /api/courses
exports.createCourse = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  const errors = validateCourse(data);
  if (Object.keys(errors).length) throw new ApiError(400, Object.values(errors)[0], errors);

  const dept = await Department.findById(data.department);
  if (!dept) throw new ApiError(400, 'Selected department does not exist', { department: 'Invalid department' });

  const course = await Course.create(data);
  await course.populate('department', 'name code');
  res.status(201).json({ success: true, message: 'Course added successfully', course: { ...course.toObject(), studentCount: 0 } });
});

// @route  GET /api/courses?search=&department=
// Also returns how many students are enrolled in each course.
exports.getCourses = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.department) filter.department = req.query.department;
  if (req.query.search) {
    const rx = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { code: rx }];
  }

  const courses = await Course.find(filter).populate('department', 'name code').sort('name').lean();

  // Count students per course with one aggregation query
  const counts = await Student.aggregate([{ $group: { _id: '$course', count: { $sum: 1 } } }]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));

  res.json({
    success: true,
    count: courses.length,
    courses: courses.map((c) => ({ ...c, studentCount: countMap[String(c._id)] || 0 })),
  });
});

// @route  PUT /api/courses/:id
exports.updateCourse = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  const errors = validateCourse(data);
  if (Object.keys(errors).length) throw new ApiError(400, Object.values(errors)[0], errors);

  const dept = await Department.findById(data.department);
  if (!dept) throw new ApiError(400, 'Selected department does not exist', { department: 'Invalid department' });

  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found');

  // If the department changes, students in this course must move too
  const departmentChanged = String(course.department) !== String(data.department);

  Object.assign(course, data);
  await course.save();
  if (departmentChanged) {
    await Student.updateMany({ course: course._id }, { department: data.department });
  }

  await course.populate('department', 'name code');
  const studentCount = await Student.countDocuments({ course: course._id });
  res.json({ success: true, message: 'Course updated successfully', course: { ...course.toObject(), studentCount } });
});

// @route  DELETE /api/courses/:id
// A course cannot be deleted while students are enrolled in it.
exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found');

  const enrolled = await Student.countDocuments({ course: course._id });
  if (enrolled > 0) {
    throw new ApiError(400, `Cannot delete: ${enrolled} student(s) are enrolled in this course`);
  }
  await course.deleteOne();
  res.json({ success: true, message: 'Course deleted successfully' });
});
