require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const User = require('./model/userSchema');
const authRoute = require('./routes/authRoute');
const userRoute = require('./routes/userRoute');
const errorHandler = require('./middleware/errorMiddleware');

if (!process.env.JWT_SECRET) {
  console.error('Startup Error: JWT_SECRET is not defined in environment variables');
  process.exit(1);
}

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Server is running',
  });
});

app.use('/api/auth', authRoute);
app.use('/api/users', userRoute);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await User.init();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
