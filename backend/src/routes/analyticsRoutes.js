const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const analyticsController = require('../controllers/analyticsController');

// All routes are admin only
router.get('/students', protect, admin, analyticsController.getAllStudentActivity);
router.get('/inactive', protect, admin, analyticsController.getInactiveStudents);
router.get('/student/:id', protect, admin, analyticsController.getStudentAnalytics);
router.get('/dashboard', protect, admin, analyticsController.getDashboardStats);

module.exports = router;
