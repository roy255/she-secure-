const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load env variables
dotenv.config();

// Sanitize Twilio Auth Token (remove trailing comma if user accidentally included it)
if (process.env.TWILIO_AUTH_TOKEN) {
  process.env.TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN.replace(/,$/, '').trim();
}

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow all origins in development or matching the local IP
    callback(null, true);
  },
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/sos', require('./routes/sos'));
app.use('/api/community', require('./routes/community'));
app.use('/api/evidence', require('./routes/evidence'));
app.use('/api/lawyers', require('./routes/lawyers'));
app.use('/api/legal', require('./routes/legal'));
app.use('/api/admin', require('./routes/admin'));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'SecureShe API is running',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    routes: [
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET  /api/auth/me',
      'POST /api/sos/activate',
      'PUT  /api/sos/:id/resolve',
      'GET  /api/community',
      'POST /api/community',
      'GET  /api/evidence',
      'POST /api/evidence',
      'GET  /api/lawyers',
      'POST /api/legal/chat',
      'GET  /api/admin/stats',
    ]
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════╗
  ║     🛡️  SecureShe API Server v1.0.0          ║
  ║     Running on port ${PORT}                     ║
  ║     Health: http://localhost:${PORT}/api/health  ║
  ╚══════════════════════════════════════════════╝
  `);
});
