import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes.js';
import reviewRoutes from './routes/review.routes.js';
import paymentRoutes from './routes/payment.routes.js';

dotenv.config();

const app = express();

// ── Connect to MongoDB ───────────────────────────────────────
connectDB();

// ── Global Middleware ────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ── Health check ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Taskලංකා API is running 🚀' });
});

// ── Routes ───────────────────────────────────────────────────
app.use('/api/auth',authRoutes);
app.use('/api/reviews',reviewRoutes);
app.use('/api/payments', paymentRoutes);

// Other routes (add as team members complete their modules)
// app.use('/api/workers',       require('./routes/worker.routes'));
//app.use('/api/bookings',      require('./routes/booking.routes'));
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
// app.use('/api/reviews',       require('./routes/review.routes'));
// app.use('/api/payments',      require('./routes/payment.routes'));
// app.use('/api/notifications', require('./routes/notification.routes'));

// ── Global Error Handler ─────────────────────────────────────
// Global Error Handler
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error('ERROR:', err.stack);

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `An account with this ${field} already exists.`,
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(', '),
    });
  }

  // JWT error
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }

  // Default
  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

// ── 404 handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ── Start server ─────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

export default app; // exported for testing