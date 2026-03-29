const express = require('express');
const router = express.Router();
const { getNote, getAllNotes, saveNote, deleteNote } = require('../controllers/notesController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);
router.get('/', getAllNotes);
router.get('/:questionId', getNote);
router.put('/:questionId', saveNote);
router.delete('/:questionId', deleteNote);

module.exports = router;
