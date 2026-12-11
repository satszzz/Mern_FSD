require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userroutes');
const errorHandler = require('./middle/erroemiddleware');

const app = express();

// Connect to Database
connectDB();

// Built-in JSON body parser
app.use(express.json());

// Routes
app.use('/api/users', userRoutes);

// Health check route
app.get('/', (req, res) => {
  res.send('User Management API is running');
});

// Global Error Middleware (must be placed after routes)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});