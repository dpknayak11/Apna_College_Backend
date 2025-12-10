const Problem = require("../models/Problem");
const moment = require("moment");
const Joi = require("joi");

/* ---------------------- JOI VALIDATION ---------------------- */

const problemSchema = Joi.object({
  topic: Joi.string().required(),
  subtopic: Joi.string().required(),
  level_indicator: Joi.string().valid("Easy", "Medium", "Hard").required(),
  article: Joi.string().allow(""),
  youtube: Joi.string().allow(""),
  leetcode: Joi.string().allow(""),
});

const bulkUploadSchema = Joi.object({
  problems: Joi.array().items(problemSchema).min(1).required(),
});

const validateSchema = (schema, data) => {
  const { error, value } = schema.validate(data, { abortEarly: false });
  return {
    isValid: !error,
    data: value,
    errors: error ? error.details.map((err) => err.message) : null,
  };
};

/* ---------------------- GET ALL PROBLEMS ---------------------- */

exports.getAllProblems = async (req, res) => {
  try {
    // const problems = await Problem.find().sort({ topic: 1, subtopic: 1 });
    const problems = await Problem.find().sort();
    res.json({
      message: "All problems fetched successfully",
      count: problems.length,
      data: problems,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching problems",
      error: error.message,
      timestamp: moment().format(),
    });
  }
};

/* ---------------------- BULK UPLOAD ---------------------- */

exports.bulkUploadProblems = async (req, res) => {
  try {
    const { problems } = req.body;

    // Validate input
    const validation = validateSchema(bulkUploadSchema, { problems });
    if (!validation.isValid) {
      return res.status(400).json({
        message: "Validation error",
        errors: validation.errors,
        timestamp: moment().format(),
      });
    }

    const uploadedProblems = [];
    const errors = [];

    let created = 0;
    let updated = 0;

    for (let i = 0; i < problems.length; i++) {
      const problemData = problems[i];

      try {
        const existingProblem = await Problem.findOne({
          topic: problemData.topic,
          subtopic: problemData.subtopic,
        });

        if (existingProblem) {
          // Update existing fields
          existingProblem.level_indicator = problemData.level_indicator;
          existingProblem.article =
            problemData.article ?? existingProblem.article;
          existingProblem.youtube =
            problemData.youtube ?? existingProblem.youtube;
          existingProblem.leetcode =
            problemData.leetcode ?? existingProblem.leetcode;

          await existingProblem.save();

          uploadedProblems.push({
            _id: existingProblem._id,
            topic: existingProblem.topic,
            subtopic: existingProblem.subtopic,
            level_indicator: existingProblem.level_indicator,
            createdAt: moment(existingProblem.createdAt).format(),
            updatedAt: moment(existingProblem.updatedAt).format(),
          });

          updated++;
        } else {
          const newProblem = new Problem({
            topic: problemData.topic,
            subtopic: problemData.subtopic,
            level_indicator: problemData.level_indicator,
            article: problemData.article ?? "",
            youtube: problemData.youtube ?? "",
            leetcode: problemData.leetcode ?? "",
            progress_tracker: false,
          });

          await newProblem.save();

          uploadedProblems.push({
            _id: newProblem._id,
            topic: newProblem.topic,
            subtopic: newProblem.subtopic,
            level_indicator: newProblem.level_indicator,
            createdAt: moment(newProblem.createdAt).format(),
          });

          created++;
        }
      } catch (itemErr) {
        errors.push({
          index: i,
          topic: problemData.topic,
          subtopic: problemData.subtopic,
          error: itemErr.message,
        });
      }
    }

    res.status(201).json({
      message: "Bulk upload completed successfully",
      summary: {
        total: problems.length,
        created,
        updated,
        failed: errors.length,
      },
      uploadedProblems,
      errors: errors.length > 0 ? errors : null,
      uploadedAt: moment().format(),
    });
  } catch (error) {
    res.status(500).json({
      message: "Error during bulk upload",
      error: error.message,
      timestamp: moment().format(),
    });
  }
};
