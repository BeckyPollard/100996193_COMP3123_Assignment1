const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_URL);
    console.log("Success connect to mongoDB atlas server yahoo");
  } catch(error) {
    console.log("Could not connect to MongoDB server!");
    process.exit(1);
  }
};

module.exports = connectDB;

