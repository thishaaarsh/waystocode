const express = require('express');
const router = express.Router();
const { solveQuestion, unsolveQuestion, getMyProgress, getRandomQuestion, solveChallengeQuestion } = require('../controllers/progressController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.get('/', getMyProgress);
router.post('/solve', solveQuestion);
router.delete('/solve/:questionId', unsolveQuestion);
router.get('/challenge-random', getRandomQuestion);
router.post('/challenge-solve', solveChallengeQuestion);

module.exports = router;
