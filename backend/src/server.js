const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const medicineRoutes = require('./routes/medicineRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for our React frontend running on local ports (e.g. 5173)
app.use(cors({
  origin: '*', // For development flexibility; can be locked down to http://localhost:5173 in production
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Dynamic request logger in development mode
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} request to ${req.url}`);
  next();
});

// API Routes mounting
app.use('/api/auth', authRoutes);
app.use('/api/medicines', medicineRoutes);

// Health/Status check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Medical Catalog backend server is healthy.' });
});

// Centralized error handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'A internal server error occurred.' });
});

app.listen(PORT, () => {
  console.log(`=============================================`);
  console.log(` Medical Catalog API running on port ${PORT}`);
  console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`=============================================`);
});
