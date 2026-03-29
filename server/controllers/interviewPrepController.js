const { GoogleGenerativeAI } = require('@google/generative-ai');

const getGenAI = () => {
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
    throw new Error('GEMINI_API_KEY is not configured in .env');
  }
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
};

// @desc  Generate a personalized interview prep plan
// @route POST /api/ai/interview-prep
const generatePrepPlan = async (req, res) => {
  try {
    const { companies, role, timeRemaining } = req.body;
    if (!companies || !companies.length || !role || !timeRemaining) {
      return res.status(400).json({ message: 'companies (array), role, and timeRemaining are required' });
    }

    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are an expert technical interview coach who has helped hundreds of engineers land jobs at top companies.
Create a personalized interview preparation plan. Respond with a JSON object ONLY (no markdown, no backticks):
{
  "overview": "<2-3 sentence summary of the plan>",
  "dailyHours": <recommended daily study hours as number>,
  "weeklyPlan": [
    {
      "week": "<Week 1 / Week 2 etc or Day 1-3 for short timelines>",
      "focus": "<main focus area>",
      "topics": ["<topic 1>", "<topic 2>", "<topic 3>"],
      "tasks": ["<specific task 1>", "<specific task 2>", "<specific task 3>"]
    }
  ],
  "companyInsights": [
    {
      "company": "<company name>",
      "focusAreas": ["<area 1>", "<area 2>"],
      "commonTopics": ["<topic 1>", "<topic 2>", "<topic 3>"],
      "interviewStyle": "<brief description of interview style>",
      "tip": "<one key insider tip>"
    }
  ],
  "dsaTopics": ["<ordered list of DSA topics to study by priority>"],
  "mockInterviewSchedule": "<when to start doing mock interviews and how often>",
  "resources": ["<resource 1>", "<resource 2>", "<resource 3>"]
}

Details:
- Companies: ${companies.join(', ')}
- Role: ${role}
- Time Remaining: ${timeRemaining}

Make the plan realistic and actionable. Break down the time remaining into weekly chunks. Prioritize topics based on the companies and role. If the time is very short (< 1 week), give a daily breakdown instead of weekly.`;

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

module.exports = { generatePrepPlan };
