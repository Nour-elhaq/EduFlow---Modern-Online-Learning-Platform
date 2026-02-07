const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const paymentController = require('../controllers/paymentController');

// Student routes
router.post('/request', protect, paymentController.createPaymentRequest);
router.get('/my-requests', protect, paymentController.getMyPaymentRequests);

// Admin routes
router.get('/all', protect, admin, paymentController.getAllPaymentRequests);
router.get('/stats', protect, admin, paymentController.getPaymentStats);
router.post('/:id/approve', protect, admin, paymentController.approvePaymentRequest);
router.post('/:id/reject', protect, admin, paymentController.rejectPaymentRequest);

module.exports = router;
