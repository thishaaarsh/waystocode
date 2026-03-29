const express = require('express');
const router = express.Router();
const { generatePrepPlan } = require('../controllers/interviewPrepController');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/interview-prep', verifyToken, generatePrepPlan);

module.exports = router;
