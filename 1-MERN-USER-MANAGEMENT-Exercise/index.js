require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const User = require('./model/userschema');
const userRoutes = require('./routes/userroutes');
const errorHandler = require('./middle/erroemiddleware');

const app = express();

// Built-in JSON body parser
app.use(express.json());

// Health check routes
app.get('/', (req, res) => {
  res.send('User Management API is running');
});

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 'OK',
    message: 'Server is running',
  });
});

// Routes
app.use('/api/users', userRoutes);

// Unknown route handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Global Error Middleware (must be placed after routes)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await User.init();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;