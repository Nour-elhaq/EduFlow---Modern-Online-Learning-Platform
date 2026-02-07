const express = require('express');
const router = express.Router();
const { loginUser, registerUser } = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', require('../middleware/authMiddleware').protect, require('../controllers/authController').getMe);

module.exports = router;
