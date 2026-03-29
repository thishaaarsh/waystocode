const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    questionId: {
      type: String,
      required: true,
    },
    approach: {
      type: String,
      default: '',
    },
    timeComplexity: {
      type: String,
      default: '',
    },
    spaceComplexity: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Each user can only have one note per question
noteSchema.index({ userId: 1, questionId: 1 }, { unique: true });

module.exports = mongoose.model('Note', noteSchema);
