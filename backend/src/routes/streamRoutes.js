const express = require('express');
const router = express.Router();
const { streamVideo, streamResource } = require('../controllers/streamController');
const { protect } = require('../middleware/authMiddleware');

router.get('/video/:filename', protect, streamVideo);
router.get('/resource/:filename', protect, streamResource);

module.exports = router;
