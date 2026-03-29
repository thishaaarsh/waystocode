const questions = require('../data/questions.json');

// @desc  Get all questions
// @route GET /api/questions
const getQuestions = (req, res) => {
  res.json(questions);
};

// @desc  Get questions grouped by topic
// @route GET /api/questions/topics
const getTopics = (req, res) => {
  const grouped = questions.reduce((acc, q) => {
    if (!acc[q.topic]) acc[q.topic] = [];
    acc[q.topic].push(q);
    return acc;
  }, {});
  res.json(grouped);
};

module.exports = { getQuestions, getTopics };
