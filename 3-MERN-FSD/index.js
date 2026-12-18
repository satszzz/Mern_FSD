require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const User = require('./model/userschema');
const Request = require('./model/requestschema');
const authRoutes = require('./routes/authroutes');
const userRoutes = require('./routes/userroutes');
const requestRoutes = require('./routes/requestroutes');
const errorHandler = require('./middle/errormiddleware');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing in .env');
  process.exit(1);
}

const app = express();

// Middleware
app.use(express.json());
app.use(cookieParser());

// Health check routes
app.get('/', (req, res) => {
  res.send('User Management and Loan Request API is running');
});

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'OK',
    message: 'Server is running',
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/requests', requestRoutes);

// Unknown route handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Global Error Middleware (must be placed after routes)
app.use(errorHandler);

const startServer = async () => {
  await connectDB();
  await User.init();
  await Request.init();
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
