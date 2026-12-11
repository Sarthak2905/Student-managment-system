// controllers/departmentController.js
const Department = require('../models/Department');
const Course = require('../models/Course');
const Student = require('../models/Student');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { validateDepartment } = require('../utils/validators');

const pick = ({ name, code, description }) => ({ name, code, description });

// @route  POST /api/departments
exports.createDepartment = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  const errors = validateDepartment(data);
  if (Object.keys(errors).length) throw new ApiError(400, Object.values(errors)[0], errors);

  const department = await Department.create(data);
  res.status(201).json({
    success: true,
    message: 'Department added successfully',
    department: { ...department.toObject(), courseCount: 0, studentCount: 0 },
  });
});

// @route  GET /api/departments
// Includes number of courses and students in each department.
exports.getDepartments = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.search) {
    const rx = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { code: rx }];
  }
  const departments = await Department.find(filter).sort('name').lean();

  const [courseCounts, studentCounts] = await Promise.all([
    Course.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }]),
    Student.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }]),
  ]);
  const cMap = Object.fromEntries(courseCounts.map((c) => [String(c._id), c.count]));
  const sMap = Object.fromEntries(studentCounts.map((c) => [String(c._id), c.count]));

  res.json({
    success: true,
    count: departments.length,
    departments: departments.map((d) => ({
      ...d,
      courseCount: cMap[String(d._id)] || 0,
      studentCount: sMap[String(d._id)] || 0,
    })),
  });
});

// @route  PUT /api/departments/:id
exports.updateDepartment = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  const errors = validateDepartment(data);
  if (Object.keys(errors).length) throw new ApiError(400, Object.values(errors)[0], errors);

  const department = await Department.findById(req.params.id);
  if (!department) throw new ApiError(404, 'Department not found');

  Object.assign(department, data);
  await department.save();

  const [courseCount, studentCount] = await Promise.all([
    Course.countDocuments({ department: department._id }),
    Student.countDocuments({ department: department._id }),
  ]);
  res.json({
    success: true,
    message: 'Department updated successfully',
    department: { ...department.toObject(), courseCount, studentCount },
  });
});

// @route  DELETE /api/departments/:id
// Blocked while courses or students still belong to the department.
exports.deleteDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) throw new ApiError(404, 'Department not found');

  const [courses, students] = await Promise.all([
    Course.countDocuments({ department: department._id }),
    Student.countDocuments({ department: department._id }),
  ]);
  if (courses > 0 || students > 0) {
    throw new ApiError(400, `Cannot delete: department has ${courses} course(s) and ${students} student(s). Remove them first.`);
  }
  await department.deleteOne();
  res.json({ success: true, message: 'Department deleted successfully' });
});
