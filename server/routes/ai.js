const express = require('express');
const router = express.Router();
const { getHint, reviewResume, jobMatch } = require('../controllers/aiController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.post('/hint', getHint);
router.post('/review-resume', reviewResume);
router.post('/job-match', jobMatch);

module.exports = router;
