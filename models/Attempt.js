const mongoose = require("mongoose");

const AttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Problem",
      required: true,
    },
    status: {
      type: Boolean,
      default: false, // false = unsolved, true = solved
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Attempt", AttemptSchema);
