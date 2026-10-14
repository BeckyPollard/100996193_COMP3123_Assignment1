require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const logger = require('./config/logger');
const mongoose = require("mongoose");
const connectDB = require('./config/db');

const healthRoutes = require('./routes/healthRoutes');
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');

const app = express();

app.use(helmet());
app.use(express.json());

connectDB();

app.use('/api', healthRoutes);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/emp', employeeRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: `Can't ${req.method} ${req.originalUrl} because this endpoint is imaginary lol.`
  });
});

console.log("Test test");

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`HELL YEAH! Application running on port ${PORT}`);
  logger.info(`HELL YEAH! Application running on port ${PORT}`);
});
