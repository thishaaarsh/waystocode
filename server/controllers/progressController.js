const Progress = require('../models/Progress');
const User = require('../models/User');
const questions = require('../data/questions.json');

// Point values by difficulty
const POINTS = { Easy: 1, Medium: 2, Hard: 3 };

// @desc  Mark a question as solved
// @route POST /api/progress/solve
const solveQuestion = async (req, res) => {
  try {
    const { questionId } = req.body;
    const userId = req.user._id;

    const question = questions.find((q) => q.id === questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Check if already solved
    const existing = await Progress.findOne({ userId, questionId });
    if (existing) {
      return res.status(200).json({ message: 'Already solved', alreadySolved: true });
    }

    // Save progress
    await Progress.create({ userId, questionId, status: 'solved' });

    // Award points
    const pts = POINTS[question.difficulty] || 1;
    await User.findByIdAndUpdate(userId, { $inc: { points: pts } });

    res.status(201).json({ message: 'Question marked as solved', pointsEarned: pts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Unmark a solved question
// @route DELETE /api/progress/solve/:questionId
const unsolveQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const userId = req.user._id;

    const progress = await Progress.findOne({ userId, questionId });
    if (!progress) {
      return res.status(404).json({ message: 'Progress entry not found' });
    }

    const question = questions.find((q) => q.id === questionId);
    const pts = question ? POINTS[question.difficulty] || 1 : 0;

    await Progress.deleteOne({ userId, questionId });
    await User.findByIdAndUpdate(userId, { $inc: { points: -pts } });

    res.json({ message: 'Question unmarked', pointsDeducted: pts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get all solved question IDs for current user
// @route GET /api/progress
const getMyProgress = async (req, res) => {
  try {
    const records = await Progress.find({ userId: req.user._id }).select('questionId status solvedAt');
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



// @desc  Get a random unsolved question for the challenge
// @route GET /api/progress/challenge-random
const getRandomQuestion = async (req, res) => {
  try {
    const userId = req.user._id;
    const solved = await Progress.find({ userId }).select('questionId');
    const solvedSet = new Set(solved.map((p) => p.questionId));
    const unsolved = questions.filter((q) => !solvedSet.has(q.id));

    if (unsolved.length === 0) {
      return res.status(200).json({ message: 'All questions solved!', allSolved: true });
    }

    const randomQ = unsolved[Math.floor(Math.random() * unsolved.length)];
    res.json({ question: randomQ });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Solve a challenge question with time validation (30 bonus points if within 25 min)
// @route POST /api/progress/challenge-solve
const solveChallengeQuestion = async (req, res) => {
  try {
    const { questionId, startedAt } = req.body;
    const userId = req.user._id;

    const question = questions.find((q) => q.id === questionId);
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Check if already solved
    const existing = await Progress.findOne({ userId, questionId });
    if (existing) {
      return res.status(200).json({ message: 'Already solved', alreadySolved: true, bonusAwarded: false });
    }

    // Validate time — must be within 25 minutes
    const elapsed = Date.now() - new Date(startedAt).getTime();
    const TWENTY_FIVE_MIN = 25 * 60 * 1000;
    const withinTime = elapsed <= TWENTY_FIVE_MIN;

    // Save progress
    await Progress.create({ userId, questionId, status: 'solved' });

    // Award points: normal difficulty points + 30 bonus if within time
    const basePts = POINTS[question.difficulty] || 1;
    const bonus = withinTime ? 30 : 0;
    const totalPts = basePts + bonus;
    await User.findByIdAndUpdate(userId, { $inc: { points: totalPts } });

    res.status(201).json({
      message: withinTime ? 'Challenge completed! Bonus awarded!' : 'Solved, but time limit exceeded.',
      pointsEarned: totalPts,
      bonus,
      withinTime,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { solveQuestion, unsolveQuestion, getMyProgress, getRandomQuestion, solveChallengeQuestion };
