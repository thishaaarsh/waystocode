const Progress = require('../models/Progress');
const questions = require('../data/questions.json');

// @desc  Get detailed analytics for current user
// @route GET /api/progress/analytics
const getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const records = await Progress.find({ userId }).select('questionId solvedAt');

    const solvedIds = new Set(records.map((r) => r.questionId));
    const totalQuestions = questions.length;
    const totalSolved = solvedIds.size;

    // --- Topic breakdown ---
    const topicMap = {};
    questions.forEach((q) => {
      if (!topicMap[q.topic]) topicMap[q.topic] = { total: 0, solved: 0 };
      topicMap[q.topic].total++;
      if (solvedIds.has(q.id)) topicMap[q.topic].solved++;
    });
    const topicBreakdown = Object.entries(topicMap).map(([topic, data]) => ({
      topic,
      total: data.total,
      solved: data.solved,
      percentage: data.total > 0 ? Math.round((data.solved / data.total) * 100) : 0,
    }));

    // --- Difficulty distribution ---
    const diffMap = { Easy: { total: 0, solved: 0 }, Medium: { total: 0, solved: 0 }, Hard: { total: 0, solved: 0 } };
    questions.forEach((q) => {
      if (diffMap[q.difficulty]) {
        diffMap[q.difficulty].total++;
        if (solvedIds.has(q.id)) diffMap[q.difficulty].solved++;
      }
    });
    const difficultyDistribution = Object.entries(diffMap).map(([difficulty, data]) => ({
      difficulty,
      total: data.total,
      solved: data.solved,
    }));

    // --- Daily activity (last 90 days) for heatmap ---
    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const dailyActivity = {};
    records.forEach((r) => {
      if (!r.solvedAt) return;
      const d = new Date(r.solvedAt);
      if (d >= ninetyDaysAgo) {
        const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD
        dailyActivity[dateStr] = (dailyActivity[dateStr] || 0) + 1;
      }
    });

    // --- Streak calculation ---
    const sortedDates = Object.keys(dailyActivity).sort().reverse();
    let currentStreak = 0;
    let maxStreak = 0;
    let tempStreak = 0;

    // Check if today or yesterday has activity (streak is alive)
    const todayStr = now.toISOString().split('T')[0];
    const yesterdayStr = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    if (sortedDates.length > 0) {
      // Calculate max streak
      const allSorted = Object.keys(dailyActivity).sort();
      tempStreak = 1;
      maxStreak = 1;
      for (let i = 1; i < allSorted.length; i++) {
        const prev = new Date(allSorted[i - 1]);
        const curr = new Date(allSorted[i]);
        const diffDays = (curr - prev) / (24 * 60 * 60 * 1000);
        if (diffDays === 1) {
          tempStreak++;
          maxStreak = Math.max(maxStreak, tempStreak);
        } else {
          tempStreak = 1;
        }
      }

      // Calculate current streak (must include today or yesterday)
      if (dailyActivity[todayStr] || dailyActivity[yesterdayStr]) {
        currentStreak = 1;
        let checkDate = dailyActivity[todayStr] ? new Date(todayStr) : new Date(yesterdayStr);
        while (true) {
          checkDate = new Date(checkDate.getTime() - 24 * 60 * 60 * 1000);
          const checkStr = checkDate.toISOString().split('T')[0];
          if (dailyActivity[checkStr]) {
            currentStreak++;
          } else {
            break;
          }
        }
      }
    }

    // --- Weekly activity (last 12 weeks) ---
    const weeklyActivity = [];
    for (let w = 0; w < 12; w++) {
      const weekStart = new Date(now.getTime() - (w + 1) * 7 * 24 * 60 * 60 * 1000);
      const weekEnd = new Date(now.getTime() - w * 7 * 24 * 60 * 60 * 1000);
      let count = 0;
      Object.entries(dailyActivity).forEach(([dateStr, cnt]) => {
        const d = new Date(dateStr);
        if (d >= weekStart && d < weekEnd) count += cnt;
      });
      const label = `W-${w}`;
      weeklyActivity.unshift({ week: label, count });
    }

    res.json({
      totalQuestions,
      totalSolved,
      topicBreakdown,
      difficultyDistribution,
      dailyActivity,
      weeklyActivity,
      currentStreak,
      maxStreak,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getAnalytics };
