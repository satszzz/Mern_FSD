const bcrypt = require('bcryptjs');
const User = require('../model/userschema');

// Create user in DB (returns user with hashed password in data)
const createUserService = async (userData) => {
  const existingUser = await User.findOne({ email: userData.email });
  if (existingUser) {
    const error = new Error('Email is already registered');
    error.statusCode = 400;
    throw error;
  }

  const user = await User.create(userData);
  return user;
};

// Fetch all users from DB
const getAllUsersService = async () => {
  return await User.find().sort({ createdAt: -1 });
};

// Fetch single user by ID
const getUserByIdService = async (id) => {
  const user = await User.findById(id);
  if (!user) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return user;
};

// Update user details in DB (hashes password if provided)
const updateUserService = async (id, updateData) => {
  if (updateData.password) {
    if (updateData.password.length < 6) {
      const error = new Error('Password must be at least 6 characters');
      error.statusCode = 400;
      throw error;
    }
    const salt = await bcrypt.genSalt(10);
    updateData.password = await bcrypt.hash(updateData.password, salt);
  }

  const updatedUser = await User.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!updatedUser) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return updatedUser;
};

// Delete user from DB
const deleteUserService = async (id) => {
  const deletedUser = await User.findByIdAndDelete(id);
  if (!deletedUser) {
    const error = new Error('User not found');
    error.statusCode = 404;
    throw error;
  }
  return deletedUser;
};

module.exports = {
  createUserService,
  getAllUsersService,
  getUserByIdService,
  updateUserService,
  deleteUserService,
};