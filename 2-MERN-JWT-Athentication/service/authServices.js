const User = require('../model/userSchema');
const generateToken = require('../utils/generateToken');

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const registerUser = async (userData = {}) => {
  const { name, email, password, age } = userData;

  // Always force USER role on public registration (ignore any role in body)
  const user = await User.create({
    name,
    email,
    password,
    age,
    role: 'USER',
  });

  return user;
};

const loginUser = async (credentials = {}) => {
  const { email, password } = credentials;

  if (!email || !password) {
    throw createHttpError('Email and password are required', 400);
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw createHttpError('User not found with this email', 404);
  }

  const isMatch = await user.comparePassword(String(password));
  if (!isMatch) {
    throw createHttpError('Incorrect password', 401);
  }

  const token = generateToken(user._id);
  return { token, user };
};

module.exports = {
  registerUser,
  loginUser,
};
