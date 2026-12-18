const mongoose = require('mongoose');
const User = require('../model/userschema');
const Request = require('../model/requestschema');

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
 * Cascade delete a user and all of their loan requests (ADMIN accounts cannot be deleted).
 */
const deleteUserService = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError('Invalid user id', 400);
  }

  const user = await User.findById(id);
  if (!user) {
    throw createNotFoundError();
  }

  if (user.role === 'ADMIN') {
    throw createHttpError('ADMIN account cannot be deleted', 403);
  }

  const deleteResult = await Request.deleteMany({ user: id });
  await User.findByIdAndDelete(id);

  return {
    deletedUser: user,
    deletedRequests: deleteResult.deletedCount || 0,
  };
};

module.exports = {
  getAllUsersService,
  getUserByIdService,
  deleteUserService,
};
