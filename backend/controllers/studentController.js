// controllers/studentController.js
const fs = require('fs');
const path = require('path');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Department = require('../models/Department');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { validateStudent } = require('../utils/validators');

// Fields the admin is allowed to set (prevents setting studentId etc. manually)
const ALLOWED = ['fullName', 'email', 'phone', 'gender', 'dateOfBirth', 'address', 'course', 'department', 'admissionDate', 'status'];
const pick = (body) => ALLOWED.reduce((obj, k) => (body[k] !== undefined ? { ...obj, [k]: body[k] } : obj), {});

// Delete an uploaded image file from disk (ignore errors if missing)
const removeImage = (imagePath) => {
  if (!imagePath) return;
  const full = path.join(__dirname, '..', imagePath);
  fs.unlink(full, () => {});
};

// Make sure the selected course exists and belongs to the selected department
const checkCourseAndDepartment = async (courseId, departmentId) => {
  const [course, department] = await Promise.all([
    Course.findById(courseId),
    Department.findById(departmentId),
  ]);
  if (!department) throw new ApiError(400, 'Selected department does not exist', { department: 'Invalid department' });
  if (!course) throw new ApiError(400, 'Selected course does not exist', { course: 'Invalid course' });
  if (String(course.department) !== String(department._id)) {
    throw new ApiError(400, 'Selected course does not belong to the selected department', { course: 'Course is not in this department' });
  }
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @route  POST /api/students
exports.createStudent = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  const errors = validateStudent(data);
  if (Object.keys(errors).length) {
    if (req.file) removeImage(`uploads/${req.file.filename}`);
    throw new ApiError(400, Object.values(errors)[0], errors);
  }
  try {
    await checkCourseAndDepartment(data.course, data.department);
    if (req.file) data.profileImage = `uploads/${req.file.filename}`;
    const student = await Student.create(data);
    await student.populate(['course', 'department']);
    res.status(201).json({ success: true, message: 'Student added successfully', student });
  } catch (err) {
    if (req.file) removeImage(`uploads/${req.file.filename}`);
    throw err;
  }
});

// @route  GET /api/students?search=&course=&gender=&department=&status=&page=&limit=&sort=
exports.getStudents = asyncHandler(async (req, res) => {
  const { search, course, gender, department, status, sort = '-createdAt' } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

  // Build the MongoDB filter step by step
  const filter = {};
  if (search && search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ fullName: rx }, { email: rx }, { studentId: rx }, { phone: rx }];
  }
  if (course) filter.course = course;
  if (department) filter.department = department;
  if (gender) filter.gender = gender;
  if (status) filter.status = status;

  const allowedSorts = ['createdAt', '-createdAt', 'fullName', '-fullName', 'admissionDate', '-admissionDate', 'studentId', '-studentId'];
  const sortBy = allowedSorts.includes(sort) ? sort : '-createdAt';

  const [students, total] = await Promise.all([
    Student.find(filter)
      .populate('course', 'name code')
      .populate('department', 'name code')
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit),
    Student.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: students.length,
    total,
    page,
    pages: Math.ceil(total / limit) || 1,
    students,
  });
});

// @route  GET /api/students/:id
exports.getStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id).populate('course').populate('department');
  if (!student) throw new ApiError(404, 'Student not found');
  res.json({ success: true, student });
});

// @route  PUT /api/students/:id
exports.updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    if (req.file) removeImage(`uploads/${req.file.filename}`);
    throw new ApiError(404, 'Student not found');
  }

  const data = pick(req.body);
  const errors = validateStudent(data, true);
  if (Object.keys(errors).length) {
    if (req.file) removeImage(`uploads/${req.file.filename}`);
    throw new ApiError(400, Object.values(errors)[0], errors);
  }

  try {
    await checkCourseAndDepartment(data.course || student.course, data.department || student.department);

    const oldImage = student.profileImage;
    if (req.file) data.profileImage = `uploads/${req.file.filename}`;
    if (req.body.removeImage === 'true' && !req.file) data.profileImage = '';

    Object.assign(student, data);
    await student.save(); // runs schema validators
    if (oldImage && data.profileImage !== undefined && oldImage !== data.profileImage) removeImage(oldImage);

    await student.populate(['course', 'department']);
    res.json({ success: true, message: 'Student updated successfully', student });
  } catch (err) {
    if (req.file) removeImage(`uploads/${req.file.filename}`);
    throw err;
  }
});

// @route  DELETE /api/students/:id
exports.deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) throw new ApiError(404, 'Student not found');
  removeImage(student.profileImage);
  res.json({ success: true, message: 'Student deleted successfully' });
});
