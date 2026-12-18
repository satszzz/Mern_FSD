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
  const normalizedEmail = email ? String(email).toLowerCase().trim() : email;
  if (normalizedEmail) {
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      throw createHttpError('Email is already registered', 409);
    }
  }

  return User.create({
    name,
    age,
    email: normalizedEmail,
    password,
    mobileNumber,
    role: 'USER',
  });
};

/**
 * Verify email and password credentials and return the authenticated user.
 */
const authenticateUser = async (email, password) => {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw createHttpError('Invalid email or password', 401);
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
