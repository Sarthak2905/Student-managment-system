// controllers/dashboardController.js
// Collects all numbers needed by the dashboard in ONE request.
const Student = require('../models/Student');
const Course = require('../models/Course');
const Department = require('../models/Department');
const asyncHandler = require('../utils/asyncHandler');

// @route  GET /api/dashboard/stats
exports.getStats = asyncHandler(async (req, res) => {
  // Start of the month 5 months ago (for a 6-month admissions chart)
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    totalStudents,
    activeStudents,
    totalCourses,
    totalDepartments,
    recentStudents,
    genderAgg,
    courseAgg,
    departmentAgg,
    monthlyAgg,
  ] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ status: 'Active' }),
    Course.countDocuments(),
    Department.countDocuments(),
    Student.find().sort('-createdAt').limit(5).populate('course', 'name code').populate('department', 'name code'),
    Student.aggregate([{ $group: { _id: '$gender', count: { $sum: 1 } } }]),
    Student.aggregate([
      { $group: { _id: '$course', count: { $sum: 1 } } },
      { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
      { $unwind: '$course' },
      { $project: { _id: 0, name: '$course.name', code: '$course.code', count: 1 } },
      { $sort: { count: -1 } },
    ]),
    Student.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: '$dept' },
      { $project: { _id: 0, name: '$dept.name', code: '$dept.code', count: 1 } },
      { $sort: { count: -1 } },
    ]),
    Student.aggregate([
      { $match: { admissionDate: { $gte: sixMonthsAgo } } },
      { $group: { _id: { y: { $year: '$admissionDate' }, m: { $month: '$admissionDate' } }, count: { $sum: 1 } } },
    ]),
  ]);

  // Build the last 6 months list, filling months with 0 admissions
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthly = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const found = monthlyAgg.find((m) => m._id.y === d.getFullYear() && m._id.m === d.getMonth() + 1);
    monthly.push({ month: `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`, count: found ? found.count : 0 });
  }

  const gender = ['Male', 'Female', 'Other'].map((g) => ({
    name: g,
    count: genderAgg.find((x) => x._id === g)?.count || 0,
  }));

  res.json({
    success: true,
    stats: {
      totalStudents,
      activeStudents,
      inactiveStudents: totalStudents - activeStudents,
      totalCourses,
      totalDepartments,
    },
    recentStudents,
    charts: { gender, courses: courseAgg, departments: departmentAgg, monthly },
  });
});
