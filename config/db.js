const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

let MONGODB_URI = process.env.MONGO_URI
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(MONGODB_URI, {
    //   useNewUrlParser: true,
    //   useUnifiedTopology: true,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

module.exports = { connectDB };
