const Joi = require('joi');

// Register validation
const registerSchema = Joi.object({
  name: Joi.string().required().min(3).max(30),
  email: Joi.string().email().required(),
  password: Joi.string().required().min(6).max(30),
});

// Login validation
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required().min(6),
});

// Single problem validation for bulk upload
const singleProblemSchema = Joi.object({
  topic: Joi.string().required().min(3).max(100),
  subtopic: Joi.string().required().min(3).max(100),
  level_indicator: Joi.string().valid('Easy', 'Medium', 'Hard').required(),
  article: Joi.string().optional().allow(''),
  youtube: Joi.string().optional().allow(''),
  leetcode: Joi.string().optional().allow(''),
});

// Bulk upload validation
const bulkUploadSchema = Joi.object({
  problems: Joi.array()
    .items(singleProblemSchema)
    .required()
    .min(1),
});

// Progress update validation
const progressUpdateSchema = Joi.object({
  problemId: Joi.string().required(),
  progress_tracker: Joi.boolean().required(),
});

// Validation function
const validateSchema = (schema, data) => {
  const { error, value } = schema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const messages = error.details.map((err) => ({
      field: err.path[0],
      message: err.message,
    }));
    return { isValid: false, errors: messages, data: null };
  }

  return { isValid: true, errors: null, data: value };
};

module.exports = {
  registerSchema,
  loginSchema,
  singleProblemSchema,
  bulkUploadSchema,
  progressUpdateSchema,
  validateSchema,
};
