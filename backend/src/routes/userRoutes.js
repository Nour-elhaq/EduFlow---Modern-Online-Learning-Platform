const express = require('express');
const router = express.Router();
const { getUsers, bulkCreateUsers, resetPassword, deleteUser } = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', protect, admin, getUsers);
router.post('/bulk', protect, admin, bulkCreateUsers);
router.post('/:id/reset-password', protect, admin, resetPassword);
router.delete('/:id', protect, admin, deleteUser);

module.exports = router;
