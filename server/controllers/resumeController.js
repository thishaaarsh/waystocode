const upload = require('../middleware/uploadMiddleware');
const pdfParse = require('pdf-parse');
const fs = require('fs');
const { reviewResume } = require('./aiController');

// @desc  Upload PDF → extract text → call AI review
// @route POST /api/resume/upload
const uploadAndReview = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No PDF file uploaded' });
    }

    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdfParse(dataBuffer);

    // Clean up the uploaded file
    fs.unlinkSync(req.file.path);

    const resumeText = pdfData.text;
    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({ message: 'Could not extract text from PDF. Ensure it is not image-based.' });
    }

    // Delegate to AI controller logic (reuse the same Gemini call)
    req.body.resumeText = resumeText;
    return reviewResume(req, res);
  } catch (err) {
    res.status(500).json({ message: 'Resume processing error: ' + err.message });
  }
};

// @desc  Upload PDF → extract text only (no AI call)
// @route POST /api/resume/extract-text
const extractText = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No PDF file uploaded' });
    }

    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdfParse(dataBuffer);

    // Clean up the uploaded file
    fs.unlinkSync(req.file.path);

    const text = pdfData.text;
    if (!text || text.trim().length < 50) {
      return res.status(400).json({ message: 'Could not extract text from PDF. Ensure it is not image-based.' });
    }

    res.json({ text });
  } catch (err) {
    res.status(500).json({ message: 'PDF text extraction error: ' + err.message });
  }
};

module.exports = { uploadAndReview, extractText };
