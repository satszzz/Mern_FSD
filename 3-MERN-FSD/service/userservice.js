const mongoose = require('mongoose');
const User = require('../model/userschema');

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const createNotFoundError = () => createHttpError('User not found', 404);

/**
 * Fetch all users ordered from newest to oldest.
 */
const getAllUsersService = async () => {
  return User.find().sort({ createdAt: -1 });
};

/**
 * Fetch a single user by ID.
 */
const getUserByIdService = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError('Invalid user id', 400);
  }

  const user = await User.findById(id);
  if (!user) {
    throw createNotFoundError();
  }
  return user;
};

/**
 * Update a user using document.save() so schema validators and pre-save hooks run.
 */
const updateUserService = async (id, updateData) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError('Invalid user id', 400);
  }

  const user = await User.findById(id).select('+password');
  if (!user) {
    throw createNotFoundError();
  }

  Object.keys(updateData).forEach((key) => {
    user[key] = updateData[key];
  });

  await user.save();
  return user;
};

/**
 * Delete a user by ID.
 */
const deleteUserService = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError('Invalid user id', 400);
  }

  const deletedUser = await User.findByIdAndDelete(id);
  if (!deletedUser) {
    throw createNotFoundError();
  }
  return deletedUser;
};

module.exports = {
  getAllUsersService,
  getUserByIdService,
  updateUserService,
  deleteUserService,
};
