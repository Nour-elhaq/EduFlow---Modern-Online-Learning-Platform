const express = require('express');
const router = express.Router();
const pageController = require('../controllers/pageController');
const { protect, admin } = require('../middleware/authMiddleware');

console.log('PageController loaded in Routes:', Object.keys(pageController));

// Public route to view page & list menu
router.get('/public/list', pageController.getPublicPages);
router.get('/:slug', pageController.getPageBySlug);

// Admin routes
router.get('/edit/:id', protect, admin, pageController.getPageById);
router.get('/', protect, admin, pageController.getPages);
router.post('/', protect, admin, pageController.createPage);
router.put('/:id', protect, admin, pageController.updatePage);
router.delete('/:id', protect, admin, pageController.deletePage);

module.exports = router;
