const express = require('express');
const router = express.Router();
const { protect, admin } = require('../middleware/authMiddleware');
const quizController = require('../controllers/quizController');

// Admin routes
router.post('/', protect, admin, quizController.createQuiz);
router.put('/:id', protect, admin, quizController.updateQuiz);
router.delete('/:id', protect, admin, quizController.deleteQuiz);

// Public routes (protected)
router.get('/:id', protect, quizController.getQuiz);
router.get('/lesson/:lessonId', protect, quizController.getQuizzesByLesson);
router.post('/:id/submit', protect, quizController.submitQuizAttempt);
router.get('/results/:lessonId', protect, quizController.getUserQuizResults);
router.get('/unlock/:lessonId', protect, quizController.checkLessonUnlock);

module.exports = router;
