try {
    const authMiddleware = require('./src/middleware/authMiddleware');
    console.log('AuthMiddleware Exports:', Object.keys(authMiddleware));

    const pageController = require('./src/controllers/pageController');
    console.log('PageController Exports:', Object.keys(pageController));

    if (!authMiddleware.admin) {
        console.error('CRITICAL: admin middleware is UNDEFINED');
    } else {
        console.log('admin middleware is OK');
    }

    if (!pageController.getPublicPages) {
        console.error('CRITICAL: getPublicPages is UNDEFINED');
    } else {
        console.log('getPublicPages is OK');
    }

} catch (e) {
    console.error('Import Error:', e);
}
