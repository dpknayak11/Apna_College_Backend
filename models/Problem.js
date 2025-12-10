const mongoose = require('mongoose');

const ProblemSchema = new mongoose.Schema(
  {
    topic: {
      type: String,
      required: true,
    },
    subtopic: {
      type: String,
      required: true,
    },
    level_indicator: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      required: true,
    },
    progress_tracker: {
      type: Boolean,
      default: false, // checkbox → false = unsolved, true = solved
    },
    article: {
      type: String,
      default: '',
    },
    youtube: {
      type: String,
      default: '',
    },
    leetcode: {
      type: String,
      default: '',
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Problem', ProblemSchema);
