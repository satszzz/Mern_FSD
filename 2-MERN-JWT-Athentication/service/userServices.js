const mongoose = require('mongoose');
const User = require('../model/userSchema');

const ALLOWED_UPDATE_FIELDS = ['name', 'email', 'password', 'age', 'role'];

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getAllUsersService = async () => {
  return await User.find().sort({ createdAt: -1 });
};

const getUserByIdService = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError('Invalid user id', 400);
  }

  const user = await User.findById(id);
  if (!user) {
    throw createHttpError('User not found', 404);
  }

  return user;
};

const updateUserService = async (id, updateData, requestingUser) => {
  if (
    requestingUser.role !== 'ADMIN' &&
    updateData &&
    Object.prototype.hasOwnProperty.call(updateData, 'role')
  ) {
    throw createHttpError('Only ADMIN can change a role', 403);
  }

  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError('Invalid user id', 400);
  }

  if (
    !updateData ||
    typeof updateData !== 'object' ||
    Array.isArray(updateData) ||
    Object.keys(updateData).length === 0
  ) {
    throw createHttpError('No fields provided to update', 400);
  }

  const fieldsToUpdate = {};
  for (const field of ALLOWED_UPDATE_FIELDS) {
    if (updateData[field] !== undefined) {
      fieldsToUpdate[field] = updateData[field];
    }
  }

  if (Object.keys(fieldsToUpdate).length === 0) {
    throw createHttpError('No fields provided to update', 400);
  }

  const user = await User.findById(id).select('+password');
  if (!user) {
    throw createHttpError('User not found', 404);
  }

  for (const [key, value] of Object.entries(fieldsToUpdate)) {
    user[key] = value;
  }

  await user.save();
  return user;
};

const deleteUserService = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError('Invalid user id', 400);
  }

  const deletedUser = await User.findByIdAndDelete(id);
  if (!deletedUser) {
    throw createHttpError('User not found', 404);
  }

  return deletedUser;
};

module.exports = {
  getAllUsersService,
  getUserByIdService,
  updateUserService,
  deleteUserService,
};
