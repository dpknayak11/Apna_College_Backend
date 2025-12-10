const Joi = require('joi');

// Validation middleware wrapper
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const messages = error.details.map((err) => ({
        field: err.path[0],
        message: err.message,
      }));
      return res.status(400).json({ message: 'Validation error', errors: messages });
    }

    req.body = value;
    next();
  };
};

// Register validation
const registerSchema = Joi.object({
  name: Joi.string().required().min(3).max(30),
  email: Joi.string().email().required(),
  password: Joi.string().required().min(6).max(30),
});

exports.validateRegister = validate(registerSchema);

// Login validation
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required().min(6),
});

exports.validateLogin = validate(loginSchema);

// Chapter creation validation
const chapterSchema = Joi.object({
  title: Joi.string().required().min(3).max(100),
  description: Joi.string().required().min(10).max(500),
  courseId: Joi.string().required(),
  content: Joi.string().optional().allow(''),
});

exports.validateChapter = validate(chapterSchema);

// Chapter update validation
const chapterUpdateSchema = Joi.object({
  title: Joi.string().optional().min(3).max(100),
  description: Joi.string().optional().min(10).max(500),
  content: Joi.string().optional().allow(''),
  isPublished: Joi.boolean().optional(),
  order: Joi.number().optional(),
});

exports.validateChapterUpdate = validate(chapterUpdateSchema);

// Problem creation validation
const problemSchema = Joi.object({
  topic: Joi.string().required().min(3).max(100),
  subtopic: Joi.string().required().min(3).max(100),
  level_indicator: Joi.string().valid('Easy', 'Medium', 'Hard').required(),
  article: Joi.string().optional().allow(''),
  youtube: Joi.string().optional().allow(''),
  leetcode: Joi.string().optional().allow(''),
});

exports.validateProblem = validate(problemSchema);

// Problem update validation
const problemUpdateSchema = Joi.object({
  topic: Joi.string().optional().min(3).max(100),
  subtopic: Joi.string().optional().min(3).max(100),
  level_indicator: Joi.string().valid('Easy', 'Medium', 'Hard').optional(),
  article: Joi.string().optional().allow(''),
  youtube: Joi.string().optional().allow(''),
  leetcode: Joi.string().optional().allow(''),
});

exports.validateProblemUpdate = validate(problemUpdateSchema);

// Progress update validation
const progressUpdateSchema = Joi.object({
  progress_tracker: Joi.boolean().required(),
});

exports.validateProgressUpdate = validate(progressUpdateSchema);
