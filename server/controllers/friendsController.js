const User = require('../models/User');

// @desc  Search users by username
// @route GET /api/friends/search?q=username
const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.status(400).json({ message: 'Search query too short' });
    }
    const users = await User.find({
      username: { $regex: q, $options: 'i' },
      _id: { $ne: req.user._id },
    })
      .select('username points avatar')
      .limit(10);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Send a friend request
// @route POST /api/friends/request/:targetId
const sendFriendRequest = async (req, res) => {
  try {
    const { targetId } = req.params;
    const currentUser = await User.findById(req.user._id);
    const targetUser = await User.findById(targetId);

    if (!targetUser) return res.status(404).json({ message: 'User not found' });
    if (currentUser.friends.includes(targetId))
      return res.status(400).json({ message: 'Already friends' });
    if (targetUser.friendRequests.includes(req.user._id))
      return res.status(400).json({ message: 'Request already sent' });

    await User.findByIdAndUpdate(targetId, {
      $addToSet: { friendRequests: req.user._id },
    });

    res.json({ message: 'Friend request sent' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Accept a friend request
// @route POST /api/friends/accept/:requesterId
const acceptFriendRequest = async (req, res) => {
  try {
    const { requesterId } = req.params;
    const currentUser = await User.findById(req.user._id);

    if (!currentUser.friendRequests.includes(requesterId)) {
      return res.status(400).json({ message: 'No pending request from this user' });
    }

    // Bidirectional friendship
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { friends: requesterId },
      $pull: { friendRequests: requesterId },
    });
    await User.findByIdAndUpdate(requesterId, {
      $addToSet: { friends: req.user._id },
    });

    res.json({ message: 'Friend request accepted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Decline or cancel a request
// @route DELETE /api/friends/request/:requesterId
const declineFriendRequest = async (req, res) => {
  try {
    const { requesterId } = req.params;
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { friendRequests: requesterId },
    });
    res.json({ message: 'Request declined' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get friends list and pending requests
// @route GET /api/friends
const getFriends = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('friends', 'username points avatar')
      .populate('friendRequests', 'username avatar');
    res.json({
      friends: user.friends,
      pendingRequests: user.friendRequests,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Remove a friend
// @route DELETE /api/friends/:friendId
const removeFriend = async (req, res) => {
  try {
    const { friendId } = req.params;
    await User.findByIdAndUpdate(req.user._id, { $pull: { friends: friendId } });
    await User.findByIdAndUpdate(friendId, { $pull: { friends: req.user._id } });
    res.json({ message: 'Friend removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  searchUsers,
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  getFriends,
  removeFriend,
};
