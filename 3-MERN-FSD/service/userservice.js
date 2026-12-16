const User = require('../model/userschema');

const createNotFoundError = () => {
  const error = new Error('User not found');
  error.statusCode = 404;
  return error;
};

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
  const user = await User.findById(id);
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
