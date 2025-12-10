const jwt = require("jsonwebtoken");
const User = require("../models/User");
const moment = require("moment");

// Generate Token
exports.generateToken = (userId) => {
  const token = jwt.sign(
    { userId: userId },
    process.env.JWT_SECRET || "secret",
    { expiresIn: "365d" }
  );
  return token;
};

// Verify Token
exports.verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }
    const token = authHeader.split(" ")[1];
    // MUST MATCH THE SECRET USED DURING LOGIN
    const secretKey = process.env.JWT_SECRET;
    if (!secretKey) {
      console.error("JWT_SECRET not found in environment!");
      return res
        .status(500)
        .json({ message: "Internal server error: Missing JWT_SECRET" });
    }
    // VERIFY TOKEN
    const decoded = jwt.verify(token, secretKey);
    // DB CHECK
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ message: "User does not exist" });
    }
    req.userId = user._id;
    next();
  } catch (error) {
    console.error("TOKEN VERIFY ERROR:", error.message);
    return res.status(401).json({
      message: "Invalid or expired token",
      error: error.message,
    });
  }
};
