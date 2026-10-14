require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const logger = require('./config/logger');
const mongoose = require("mongoose");

const healthRoutes = require('./routes/healthRoutes');
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');

const app = express();

app.use(helmet());
app.use(express.json());

mongoose.connect(process.env.DB_URL)
  .then(() => {
    console.log("Success connect to mongoDB atlas server yahoo");
    app.listen(PORT, () => {
      console.log(`Server listening at port: ${PORT}!`);
    });
  })
  .catch((error) => {
    console.log(`ERROR: ${error}`);
    console.log("Could not connect to MongoDB server!");
  });

app.use('/api', healthRoutes);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/emp', employeeRoutes);

app.use((req, res) => {
  res.status(404).json({
    error: `Can't ${req.method} ${req.originalUrl} because this endpoint is imaginary lol.`
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  logger.info(`HELL YEAH! Application running on port ${PORT}`);
});
