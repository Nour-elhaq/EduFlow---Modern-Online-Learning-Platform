const express = require('express');
const router = express.Router();
const { updateProgress, getCourseProgress } = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');

router.post('/:lessonId', protect, updateProgress);
router.get('/course/:courseId', protect, getCourseProgress);

module.exports = router;
