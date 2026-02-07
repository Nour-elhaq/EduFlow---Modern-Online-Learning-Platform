const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/', protect, admin, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'video', maxCount: 1 }]), (req, res) => {
    let response = {};
    if (req.files['image']) {
        response.image = `/${req.files['image'][0].path.replace(/\\/g, '/')}`;
    }
    if (req.files['video']) {
        response.video = `/${req.files['video'][0].path.replace(/\\/g, '/')}`;
    }
    res.send(response);
});

module.exports = router;
