const Attempt = require("../models/Attempt");
const Problem = require("../models/Problem");
const moment = require("moment");

// Get all attempts for a user
exports.getAll = async (req, res) => {
  try {
    const userId = req.userId;
    const attempts = await Attempt.find({ userId: userId });
    res.json({
      message: "All attempts fetched successfully",
      data: attempts,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching attempts",
      error: error.message,
      timestamp: moment().format(),
    });
  }
};

// Get single attempt by ID
exports.get = async (req, res) => {
  try {
    const { attemptId } = req.body;
    const userId = req.userId;
    if (!attemptId) {
      return res.status(400).json({
        message: "Attempt ID is required in payload",
      });
    }
    const attempt = await Attempt.findById({ _id: attemptId });
    if (!attempt) {
      return res.status(404).json({ message: "Attempt not found" });
    }

    // Check if attempt belongs to current user
    if (attempt.userId._id.toString() !== userId) {
      return res.status(403).json({
        message: "You can only view your own attempts",
      });
    }
    res.json({
      message: "Attempt fetched successfully",
      data: attempt,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching attempt",
      error: error.message,
      timestamp: moment().format(),
    });
  }
};

// Create or Update attempt
exports.createUpdate = async (req, res) => {
  try {
    const { problemId, status } = req.body;
    const userId = req.userId;

    // Validate required fields
    if (!problemId) {
      return res.status(400).json({
        message: "problemId is required in payload",
        timestamp: moment().format(),
      });
    }
    if (status === undefined || status === null) {
      return res.status(400).json({
        message: "status is required in payload (true/false)",
        timestamp: moment().format(),
      });
    }
    // Check if problem exists
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({
        message: "Problem not found",
        timestamp: moment().format(),
      });
    }
    // Check if attempt already exists for this user and problem
    const existingAttempt = await Attempt.findOne({ userId, problemId });
    if (existingAttempt) {
      // Update existing attempt
      existingAttempt.status = status;
      await existingAttempt.save();
      res.json({ message: "Attempt updated successfully" });
    } else {
      // Create new attempt
      const newAttempt = new Attempt({
        userId,
        problemId,
        status,
      });
      await newAttempt.save();
      res.status(201).json({
        message: "Attempt created successfully",
      });
    }
  } catch (error) {
    res.status(500).json({
      message: "Error creating or updating attempt",
      error: error.message,
      timestamp: moment().format(),
    });
  }
};


// Get Progress Report (Easy / Medium / Hard)
exports.getAllProgress = async (req, res) => {
  try {
    const userId = req.userId;
    // Get all solved attempts for user
    const attempts = await Attempt.find({ userId });
    // Get all problems (Easy/Medium/Hard)
    const allProblems = await Problem.find();
    // Group problems by level
    const levels = ["Easy", "Medium", "Hard"];
    const result = {};
    levels.forEach(level => {
      const problemsOfLevel = allProblems.filter(p => p.level_indicator === level);
      const total = problemsOfLevel.length;
      const solved = problemsOfLevel.filter(problem =>
        attempts.some(a => a.problemId.toString() === problem._id.toString())
      ).length;
      const percentage = total > 0 ? Math.round((solved / total) * 100) : 0;
      result[level] = {
        total,
        solved,
        percentage: percentage + "%"
      };
    });
    return res.json({
      message: "Progress report generated successfully",
      data: result
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error generating progress",
      error: error.message,
      timestamp: moment().format()
    });
  }
};
