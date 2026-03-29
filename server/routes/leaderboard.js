const express = require('express');
const router = express.Router();
const { getLeaderboard, getFriendsLeaderboard } = require('../controllers/leaderboardController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', getLeaderboard);
router.get('/friends', verifyToken, getFriendsLeaderboard);

module.exports = router;
