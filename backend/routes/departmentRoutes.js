// routes/departmentRoutes.js
const express = require('express');
const {
  createDepartment, getDepartments, updateDepartment, deleteDepartment,
} = require('../controllers/departmentController');
const { protect } = require('../middleware/authMiddleware');
const validateObjectId = require('../middleware/validateObjectId');

const router = express.Router();
router.use(protect);

router.route('/').post(createDepartment).get(getDepartments);
router.route('/:id').put(validateObjectId, updateDepartment).delete(validateObjectId, deleteDepartment);

module.exports = router;
