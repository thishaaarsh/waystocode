const User = require('../models/User');

// @desc  Get global leaderboard (top 50)
// @route GET /api/leaderboard
const getLeaderboard = async (req, res) => {
  try {
    const users = await User.find()
      .sort({ points: -1 })
      .limit(50)
      .select('username points avatar createdAt');

    const leaderboard = users.map((u, index) => ({
      rank: index + 1,
      _id: u._id,
      username: u.username,
      points: u.points,
      avatar: u.avatar,
    }));

    res.json(leaderboard);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get friends leaderboard for current user
// @route GET /api/leaderboard/friends
const getFriendsLeaderboard = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate(
      'friends',
      'username points avatar'
    );

    const combined = [
      { _id: user._id, username: user.username, points: user.points, avatar: user.avatar },
      ...user.friends,
    ].sort((a, b) => b.points - a.points);

    const leaderboard = combined.map((u, i) => ({
      rank: i + 1,
      _id: u._id,
      username: u.username,
      points: u.points,
      avatar: u.avatar,
      isMe: u._id.toString() === req.user._id.toString(),
    }));

    res.json(leaderboard);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getLeaderboard, getFriendsLeaderboard };
