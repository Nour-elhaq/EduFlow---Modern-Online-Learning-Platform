const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const accessController = require('../controllers/accessController');

// Admin routes
router.post('/grant', protect, admin, accessController.grantAccess);
router.put('/:id', protect, admin, accessController.updateAccess);
router.delete('/:id', protect, admin, accessController.revokeAccess);
router.get('/course/:courseId', protect, admin, accessController.getAccessByCourse);
router.get('/user/:userId', protect, admin, accessController.getAccessByUser);
router.get('/all', protect, admin, accessController.getAllAccess);

// Student route - check own access
router.get('/check/:courseId', protect, accessController.checkAccess);

module.exports = router;
