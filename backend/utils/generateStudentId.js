// utils/generateStudentId.js
// Uses an atomic counter so two students never get the same ID.
// Format: STU-<year>-<4 digit number>  e.g. STU-2026-0007
const Counter = require('../models/Counter');

const generateStudentId = async () => {
  const counter = await Counter.findByIdAndUpdate(
    'student',
    { $inc: { seq: 1 } },
    { returnDocument: 'after', upsert: true }
  );
  const year = new Date().getFullYear();
  return `STU-${year}-${String(counter.seq).padStart(4, '0')}`;
};

module.exports = generateStudentId;
