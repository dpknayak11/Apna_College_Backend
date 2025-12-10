const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const moment = require('moment');
const db = require('./config/db');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
const corsConfig = {
  origin: '*',
  optionsSuccessStatus: 200,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
};
app.options("", cors(corsConfig));
app.use(express.json());

// Add request timestamp
app.use((req, res, next) => {
  req.requestTime = moment().format();
  next();
});

// Database connection
db.connectDB();

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/problems', require('./routes/problemRoutes'));
app.use('/api/attempts', require('./routes/attemptRoutes'));

// Health check route
app.get('/', (req, res) => {
  res.json({
    status: 'Server is running',
    timestamp: moment().format(),
    uptime: process.uptime(),
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Internal server error',
    error: err.message,
    timestamp: moment().format(),
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} at ${moment().format()}`);
});
