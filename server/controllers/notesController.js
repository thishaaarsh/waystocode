const Note = require('../models/Note');

// @desc  Get note for a specific question
// @route GET /api/notes/:questionId
const getNote = async (req, res) => {
  try {
    const note = await Note.findOne({ userId: req.user._id, questionId: req.params.questionId });
    res.json(note || { approach: '', timeComplexity: '', spaceComplexity: '', notes: '' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get all notes for current user
// @route GET /api/notes
const getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.user._id }).select('questionId approach timeComplexity spaceComplexity notes updatedAt');
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Save or update note for a question
// @route PUT /api/notes/:questionId
const saveNote = async (req, res) => {
  try {
    const { approach, timeComplexity, spaceComplexity, notes } = req.body;
    const note = await Note.findOneAndUpdate(
      { userId: req.user._id, questionId: req.params.questionId },
      { approach, timeComplexity, spaceComplexity, notes },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Delete note for a question
// @route DELETE /api/notes/:questionId
const deleteNote = async (req, res) => {
  try {
    await Note.deleteOne({ userId: req.user._id, questionId: req.params.questionId });
    res.json({ message: 'Note deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getNote, getAllNotes, saveNote, deleteNote };
