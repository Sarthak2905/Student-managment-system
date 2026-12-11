// utils/validators.js
// Simple request-body validation helpers (no extra library needed).
// Each function returns an object of { field: 'error message' }.
// An empty object means the data is valid.

const isEmail = (v) => /^\S+@\S+\.\S+$/.test(v || '');
const isEmpty = (v) => v === undefined || v === null || String(v).trim() === '';

const validateRegister = ({ name, email, password }) => {
  const errors = {};
  if (isEmpty(name) || String(name).trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!isEmail(email)) errors.email = 'Please enter a valid email';
  if (!password || password.length < 6) errors.password = 'Password must be at least 6 characters';
  return errors;
};

const validateLogin = ({ email, password }) => {
  const errors = {};
  if (!isEmail(email)) errors.email = 'Please enter a valid email';
  if (isEmpty(password)) errors.password = 'Password is required';
  return errors;
};

// `partial = true` is used for updates (only validate fields that were sent)
const validateStudent = (data, partial = false) => {
  const errors = {};
  const check = (field, condition, message) => {
    if (partial && data[field] === undefined) return;
    if (condition) errors[field] = message;
  };
  check('fullName', isEmpty(data.fullName) || String(data.fullName).trim().length < 2, 'Full name must be at least 2 characters');
  check('email', !isEmail(data.email), 'Please enter a valid email');
  check('phone', !/^[6-9]\d{9}$/.test(data.phone || ''), 'Phone must be a valid 10-digit mobile number');
  check('gender', !['Male', 'Female', 'Other'].includes(data.gender), 'Gender must be Male, Female or Other');
  check('dateOfBirth', isEmpty(data.dateOfBirth) || isNaN(Date.parse(data.dateOfBirth)) || new Date(data.dateOfBirth) >= new Date(), 'Enter a valid date of birth in the past');
  check('address', isEmpty(data.address), 'Address is required');
  check('course', isEmpty(data.course), 'Course is required');
  check('department', isEmpty(data.department), 'Department is required');
  check('admissionDate', isEmpty(data.admissionDate) || isNaN(Date.parse(data.admissionDate)), 'Enter a valid admission date');
  if (data.status !== undefined && !['Active', 'Inactive'].includes(data.status)) errors.status = 'Status must be Active or Inactive';
  return errors;
};

const validateCourse = (data) => {
  const errors = {};
  if (isEmpty(data.name)) errors.name = 'Course name is required';
  if (!/^[A-Za-z0-9-]{2,15}$/.test(String(data.code || '').trim())) errors.code = 'Code must be 2-15 letters/numbers';
  if (isEmpty(data.duration)) errors.duration = 'Duration is required';
  if (isEmpty(data.department)) errors.department = 'Department is required';
  return errors;
};

const validateDepartment = (data) => {
  const errors = {};
  if (isEmpty(data.name)) errors.name = 'Department name is required';
  if (!/^[A-Za-z0-9-]{2,10}$/.test(String(data.code || '').trim())) errors.code = 'Code must be 2-10 letters/numbers';
  return errors;
};

module.exports = { validateRegister, validateLogin, validateStudent, validateCourse, validateDepartment };
