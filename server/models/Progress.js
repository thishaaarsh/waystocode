const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    questionId: {
      type: String, // matches "id" field in questions.json
      required: true,
    },
    status: {
      type: String,
      enum: ['attempted', 'solved'],
      default: 'solved',
    },
    solvedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Each user can only have one progress entry per question
progressSchema.index({ userId: 1, questionId: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
