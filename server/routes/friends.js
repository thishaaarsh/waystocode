const express = require('express');
const router = express.Router();
const {
  searchUsers,
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  getFriends,
  removeFriend,
} = require('../controllers/friendsController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.get('/', getFriends);
router.get('/search', searchUsers);
router.post('/request/:targetId', sendFriendRequest);
router.post('/accept/:requesterId', acceptFriendRequest);
router.delete('/request/:requesterId', declineFriendRequest);
router.delete('/:friendId', removeFriend);

module.exports = router;
