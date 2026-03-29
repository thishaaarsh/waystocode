const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const { uploadAndReview, extractText } = require('../controllers/resumeController');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/upload', verifyToken, upload.single('resume'), uploadAndReview);
router.post('/extract-text', verifyToken, upload.single('resume'), extractText);

module.exports = router;
