const express = require('express');
const router = express.Router();
const { getQuestions, getTopics } = require('../controllers/questionsController');

router.get('/', getQuestions);
router.get('/topics', getTopics);

module.exports = router;
