require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { connectDB } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const creditRoutes = require('./routes/creditRoutes');
const roadmapRoutes = require('./routes/roadmapRoutes');
const paymentReminderRoutes = require('./routes/paymentReminderRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const aiRoutes = require('./routes/aiRoutes');
const creditReportRoutes = require('./routes/creditReportRoutes');
const { startReminderScheduler } = require('./jobs/reminderScheduler');
const { csrfProtection } = require('./middleware/authMiddleware');

const PORT = process.env.PORT || 5000;
const CLIENT_URL = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');

if (!process.env.JWT_SECRET) {
  console.error('FATAL: JWT_SECRET is not configured in environment variables.');
  process.exit(1);
}

const app = express();

// Trust reverse proxy in production for secure cookies
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// CORS with credentials enabled for cookie-based auth
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'creditlift-api' });
});

// CSRF protection for state-changing API requests
app.use('/api', csrfProtection);

// Authentication routes
app.use('/api/auth', authRoutes);

// Credit assessment & health analysis routes
app.use('/api/credit', creditRoutes);

// Personalized credit improvement roadmap routes
app.use('/api/roadmap', roadmapRoutes);

// Payment reminders & in-app notification routes
app.use('/api/reminders', paymentReminderRoutes);
app.use('/api/notifications', notificationRoutes);

// Gemini AI credit assistant routes
app.use('/api/ai', aiRoutes);

// AI Credit Report Analyzer routes
app.use('/api/credit-report', creditReportRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Requested endpoint not found.',
  });
});

// Global error handler (never expose stack traces to clients)
app.use((err, _req, res, _next) => {
  console.error('Unhandled server error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: 'An unexpected server error occurred.',
  });
});

const mongoose = require('mongoose');

const startServer = async () => {
  try {
    await connectDB();
    startReminderScheduler();
    const server = app.listen(PORT, () => {
      console.log(`CreditLift server running on port ${PORT} (${process.env.NODE_ENV || 'development'})`);
    });

    const shutdown = (signal) => {
      console.log(`Received ${signal}. Closing CreditLift server...`);
      server.close(async () => {
        await mongoose.connection.close().catch(() => {});
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
