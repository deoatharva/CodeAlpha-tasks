const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./config/db');

// Load environment variables from root or backend folder
dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config(); // Fallback for local folder .env

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// CORS Config
const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
};
app.use(cors(corsOptions));

// Security HTTP headers
app.use(
  helmet({
    crossOriginResourcePolicy: false, // Allows cross-origin file downloads
  })
);

// Express JSON Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate Limiting for security
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Serve uploads folder statically for convenience
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount REST API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/meetings', require('./routes/meetingRoutes'));
app.use('/api/files', require('./routes/fileRoutes'));
app.use('/api/whiteboard', require('./routes/whiteboardRoutes'));

// Root Endpoint
app.get('/', (req, res) => {
  res.send('Collaboration Hub Backend API is running...');
});

// Custom Error Handler Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Server Error',
  });
});

// Initialize Socket.io on Server
const io = socketio(server, {
  cors: corsOptions,
});

// Attach Socket Handler
require('./socket/socketHandler')(io);

// Expose Socket.io instance to app for rest controllers (if needed)
app.set('io', io);

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
