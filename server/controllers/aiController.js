const { GoogleGenerativeAI } = require('@google/generative-ai');

const getGenAI = () => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    throw new Error('GEMINI_API_KEY is not configured in .env');
  }
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
};

// @desc  Get a conceptual AI hint for a DSA question
// @route POST /api/ai/hint
const getHint = async (req, res) => {
  try {
    const { questionTitle, topic, difficulty } = req.body;
    if (!questionTitle) {
      return res.status(400).json({ message: 'questionTitle is required' });
    }

    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are a helpful DSA tutor. The student is working on:
Question: "${questionTitle}"
Topic: ${topic}
Difficulty: ${difficulty}

Provide a gentle, conceptual hint to guide the student in the right direction. 
Rules:
- Do NOT give the complete solution or actual code.
- Focus on the algorithm approach, data structure to use, or an analogy to help them think.
- Keep it to 3-4 sentences maximum.
- Be encouraging.`;

    const result = await model.generateContent(prompt);
    const hint = result.response.text();
    res.json({ hint });
  } catch (err) {
    if (err.message.includes('GEMINI_API_KEY')) {
      return res.status(503).json({ message: err.message });
    }
    res.status(500).json({ message: 'AI service error: ' + err.message });
  }
};

// @desc  Review an uploaded resume (text extracted by caller)
// @route POST /api/ai/review-resume
const reviewResume = async (req, res) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText) {
      return res.status(400).json({ message: 'resumeText is required' });
    }

    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are an expert technical resume reviewer for software engineering roles.
Analyze the following resume and respond with a JSON object ONLY (no markdown, no backticks):
{
  "score": <number 0-100>,
  "summary": "<2 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>", "<weakness 3>"],
  "formattingIssues": ["<issue 1>", "<issue 2>"],
  "recommendations": ["<rec 1>", "<rec 2>", "<rec 3>"]
}

Resume:
${resumeText.substring(0, 8000)}`;

    const result = await model.generateContent(prompt);
    const raw = result.response.text().trim();

    // Strip potential markdown code fences
    const cleaned = raw.replace(/^```json?\n?/, '').replace(/\n?```$/, '');
    const parsed = JSON.parse(cleaned);
    res.json(parsed);
  } catch (err) {
    if (err.message.includes('GEMINI_API_KEY')) {
      return res.status(503).json({ message: err.message });
    }
    res.status(500).json({ message: 'AI service error: ' + err.message });
  }
};

// @desc  Match resume against job description and produce prep plan
// @route POST /api/ai/job-match
const jobMatch = async (req, res) => {
  try {
    const { resumeText, jobDescription } = req.body;
    if (!resumeText || !jobDescription) {
      return res.status(400).json({ message: 'resumeText and jobDescription are required' });
    }

    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are an expert career coach and technical recruiter.
Analyze the following resume against the job description and respond with a JSON object ONLY (no markdown, no backticks):
{
  "relevanceScore": <number 0-100>,
  "relevanceSummary": "<2 sentence explanation of the score>",
  "matchedSkills": ["<skill 1>", "<skill 2>"],
  "missingSkills": ["<missing skill 1>", "<missing skill 2>"],
  "gapAnalysis": "<paragraph describing the gap between the candidate and the role>",
  "prepPlan": {
    "week1": "<what to study/do in week 1>",
    "week2": "<what to study/do in week 2>",
    "week3": "<what to study/do in week 3>",
    "week4": "<what to study/do in week 4>"
  },
  "topInterviewTopics": ["<topic 1>", "<topic 2>", "<topic 3>", "<topic 4>", "<topic 5>"]
}

RESUME:
${resumeText.substring(0, 4000)}

JOB DESCRIPTION:
${jobDescription.substring(0, 4000)}`;

    const result = await model.generateContent(prompt);
    const raw = result.response.text().trim();
    const cleaned = raw.replace(/^```json?\n?/, '').replace(/\n?```$/, '');
    const parsed = JSON.parse(cleaned);
    res.json(parsed);
  } catch (err) {
    if (err.message.includes('GEMINI_API_KEY')) {
      return res.status(503).json({ message: err.message });
    }
    res.status(500).json({ message: 'AI service error: ' + err.message });
  }
};

module.exports = { getHint, reviewResume, jobMatch };
