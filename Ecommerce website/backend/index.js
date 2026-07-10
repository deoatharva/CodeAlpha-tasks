const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const { errorHandler, notFound } = require('./middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

// Create static resource folders if they don't exist
const publicDirs = [
  path.join(__dirname, 'public'),
  path.join(__dirname, 'public', 'uploads'),
  path.join(__dirname, 'public', 'invoices')
];
publicDirs.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// --- Security Middleware ---
app.use(helmet({
  crossOriginResourcePolicy: false // Allows loading images from backend locally
}));

// CORS Configuration
const corsOptions = {
  origin: '*', // In production, replace with specific domain, e.g. ['http://localhost:5173']
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Rate Limiting (Prevent DDoS/Brute force)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});
// Apply rate limiter to general api endpoints
app.use('/api/', limiter);

// Request Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Static Folders Mapping ---
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));
app.use('/invoices', express.static(path.join(__dirname, 'public', 'invoices')));

// --- Routes Registration ---
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/coupons', require('./routes/couponRoutes'));
app.use('/api/blogs', require('./routes/blogRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Welcome Endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the UmbrellaHub Enterprise API Server',
    environment: process.env.USE_FIREBASE_MOCK === 'true' ? 'Development (Local Mock DB)' : 'Production (Firestore)'
  });
});

// --- Error Handling ---
app.use(notFound);
app.use(errorHandler);

// Start Express Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`UmbrellaHub server running on port ${PORT}`);
  console.log(`Backend Static Uploads: http://localhost:${PORT}/uploads`);
  console.log(`Database State: ${process.env.USE_FIREBASE_MOCK === 'true' ? 'LOCAL PERSISTENT JSON' : 'CLOUD FIRESTORE'}`);
  console.log(`====================================================`);
});
