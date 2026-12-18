const User = require('../model/userschema');

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

/**
 * Register a new user with the default 'USER' role.
 */
const registerUser = async ({ name, age, email, password, mobileNumber } = {}) => {
  return User.create({
    name,
    age,
    email,
    password,
    ...(mobileNumber !== undefined ? { mobileNumber } : {}),
    role: 'USER',
  });
};

/**
 * Verify email and password credentials and return the authenticated user.
 */
const authenticateUser = async (email, password) => {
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

  return user;
};

/**
 * Change password for the authenticated user after verifying currentPassword.
 */
const changeUserPassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw createHttpError('User not found', 404);
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw createHttpError('Current password is incorrect', 401);
  }

  user.password = newPassword;
  await user.save();
};

module.exports = {
  registerUser,
  authenticateUser,
  changeUserPassword,
};
