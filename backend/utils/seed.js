// utils/seed.js
// Fills the database with a demo admin + sample departments, courses and students.
// Run with:  npm run seed
// WARNING: this deletes existing students, courses and departments first.
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

const Admin = require('../models/Admin');
const Department = require('../models/Department');
const Course = require('../models/Course');
const Student = require('../models/Student');
const Counter = require('../models/Counter');

const firstNames = {
  Male: ['Aarav', 'Rohan', 'Vivek', 'Aditya', 'Sahil', 'Omkar', 'Pranav', 'Yash', 'Kunal', 'Tejas', 'Nikhil', 'Siddharth'],
  Female: ['Sneha', 'Priya', 'Ananya', 'Pooja', 'Rutuja', 'Shruti', 'Neha', 'Komal', 'Aishwarya', 'Sakshi', 'Isha', 'Tanvi'],
  Other: ['Alex', 'Sam'],
};
const lastNames = ['Patil', 'Jadhav', 'Pawar', 'Deshmukh', 'Kulkarni', 'Shinde', 'More', 'Joshi', 'Gaikwad', 'Kale', 'Bhosale', 'Chavan'];
const cities = ['Baramati', 'Pune', 'Satara', 'Solapur', 'Kolhapur', 'Nashik', 'Ahmednagar'];

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Seeding...');

  await Promise.all([Student.deleteMany(), Course.deleteMany(), Department.deleteMany(), Counter.deleteMany()]);

  // Demo admin (only created if it doesn't exist yet)
  const adminEmail = 'admin@college.edu';
  if (!(await Admin.findOne({ email: adminEmail }))) {
    await Admin.create({ name: 'College Admin', email: adminEmail, password: 'admin123' });
  }

  const departments = await Department.insertMany([
    { name: 'Computer Science', code: 'CS', description: 'Computer applications, programming and software development.' },
    { name: 'Commerce', code: 'COM', description: 'Accounting, finance, taxation and business studies.' },
    { name: 'Management', code: 'MGT', description: 'Business administration and management programmes.' },
    { name: 'Science', code: 'SCI', description: 'Physics, chemistry, mathematics and life sciences.' },
  ]);
  const d = Object.fromEntries(departments.map((x) => [x.code, x._id]));

  const courses = await Course.insertMany([
    { name: 'Bachelor of Computer Applications', code: 'BCA', duration: '3 Years', department: d.CS, description: 'Undergraduate programme in computer applications.' },
    { name: 'BSc Computer Science', code: 'BSC-CS', duration: '3 Years', department: d.CS, description: 'Core computer science fundamentals.' },
    { name: 'Master of Computer Applications', code: 'MCA', duration: '2 Years', department: d.CS, description: 'Postgraduate programme in computer applications.' },
    { name: 'Bachelor of Commerce', code: 'BCOM', duration: '3 Years', department: d.COM, description: 'Undergraduate commerce programme.' },
    { name: 'BBA (Computer Applications)', code: 'BBA-CA', duration: '3 Years', department: d.MGT, description: 'Business administration with computer applications.' },
    { name: 'BSc Physics', code: 'BSC-PHY', duration: '3 Years', department: d.SCI, description: 'Undergraduate physics programme.' },
  ]);

  // Students must be created one by one so the Student ID hook runs in order
  const used = new Set();
  for (let i = 0; i < 28; i++) {
    const gender = i % 13 === 12 ? 'Other' : i % 2 === 0 ? 'Male' : 'Female';
    let first, last, email;
    do {
      first = rand(firstNames[gender]);
      last = rand(lastNames);
      email = `${first}.${last}${i}@student.edu`.toLowerCase();
    } while (used.has(email));
    used.add(email);

    const course = rand(courses);
    const monthsAgo = Math.floor(Math.random() * 6);
    const admission = new Date();
    admission.setMonth(admission.getMonth() - monthsAgo);
    admission.setDate(Math.min(admission.getDate(), 1 + Math.floor(Math.random() * 27)));

    await Student.create({
      fullName: `${first} ${last}`,
      email,
      phone: `9${String(Math.floor(100000000 + Math.random() * 899999999))}`,
      gender,
      dateOfBirth: new Date(2002 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 27)),
      address: `${10 + i}, Main Road, ${rand(cities)}, Maharashtra`,
      course: course._id,
      department: course.department,
      admissionDate: admission,
      status: i % 7 === 0 ? 'Inactive' : 'Active',
    });
  }

  console.log('✅ Seed complete');
  console.log('   Login with: admin@college.edu / admin123');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
