// models/Student.js
const mongoose = require('mongoose');
const generateStudentId = require('../utils/generateStudentId');

const studentSchema = new mongoose.Schema(
  {
    // Auto-generated like STU-2026-0001 (see pre('validate') below)
    studentId: { type: String, unique: true },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [80, 'Full name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [/^[6-9]\d{9}$/, 'Phone must be a valid 10-digit mobile number'],
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: { values: ['Male', 'Female', 'Other'], message: 'Gender must be Male, Female or Other' },
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
      validate: {
        validator: (v) => v < new Date(),
        message: 'Date of birth must be in the past',
      },
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      maxlength: [250, 'Address cannot exceed 250 characters'],
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required'],
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    admissionDate: {
      type: Date,
      required: [true, 'Admission date is required'],
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },
    profileImage: { type: String, default: '' }, // path like /uploads/xyz.jpg
  },
  { timestamps: true }
);

// Generate the Student ID only for new documents
studentSchema.pre('validate', async function () {
  if (this.isNew && !this.studentId) {
    this.studentId = await generateStudentId();
  }
});

module.exports = mongoose.model('Student', studentSchema);
