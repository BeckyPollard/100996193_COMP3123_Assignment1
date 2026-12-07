require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const path = require('path');
const cors = require('cors');
const {limiter} = require('./middleware/limiter');
const logger = require('./config/logger');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const healthRoutes = require('./routes/healthRoutes');
const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');

const app = express();

app.use(helmet({
  crossOriginResourcePolicy: {policy: 'cross-origin'}
}));

const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:3000';
app.use(cors({
  origin: (origin, callback) => {
    if(!origin || origin === allowedOrigin) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy: Origin ${origin} is not allowed`));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(limiter);
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use((req, res, next) => {
  logger.info(`API Request: ${req.method} ${req.originalUrl} from IP ${req.ip}`);
  next();
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

connectDB();

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/emp', employeeRoutes);

app.use((req, res, next) => {
  logger.warn(`Unsupported route called ${req.method} ${req.originalUrl} by ${req.ip}`);
  res.status(404).json({
    status: false,
    error: `Can't ${req.method} ${req.originalUrl} because this endpoint is imaginary lol.`
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`[SERVER] HELL YEAH! Application running on port ${PORT}`);
});
