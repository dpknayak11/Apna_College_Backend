const User = require("../models/User");
const bcrypt = require("bcryptjs");
const moment = require("moment");
const authMiddleware = require("../middleware/authMiddleware");
const {
  registerSchema,
  loginSchema,
  validateSchema,
} = require("../utils/validation");

// Register
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    const validation = validateSchema(registerSchema, {
      name,
      email,
      password,
    });
    if (!validation.isValid) {
      return res.status(400).json({
        message: "Validation error",
        errors: validation.errors,
        timestamp: moment().format(),
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "Email already in use",
        timestamp: moment().format(),
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user (all users are students)
    const user = new User({
      name,
      email,
      password: hashedPassword,
    });

    await user.save();

    // Generate token using middleware function
    const tokenData = authMiddleware.generateToken(user._id);

    res.status(201).json({
      message: "User registered successfully as Student",
      token: tokenData,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Error registering user",
      error: error.message,
      timestamp: moment().format(),
    });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    const validation = validateSchema(loginSchema, { email, password });
    if (!validation.isValid) {
      return res.status(400).json({
        message: "Validation error",
        errors: validation.errors,
        timestamp: moment().format(),
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
        timestamp: moment().format(),
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
        timestamp: moment().format(),
      });
    }

    // Generate token using middleware function
    const tokenData = authMiddleware.generateToken(user._id);

    res.json({
      message: "Login successful",
      token: tokenData,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Error logging in",
      error: error.message,
      timestamp: moment().format(),
    });
  }
};

// Get Profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById({ _id: req.userId }).select("-password");
    if (!user) {
      return res.status(404).json({
        message: "User not found",
        timestamp: moment().format(),
      });
    }
    res.json({
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching profile",
      error: error.message,
      timestamp: moment().format(),
    });
  }
};
