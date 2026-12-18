const mongoose = require('mongoose');
const User = require('../model/userschema');

const ALLOWED_UPDATE_FIELDS = [
  'name',
  'age',
  'email',
  'password',
  'mobileNumber',
  'role',
];

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Create user in DB
const createUserService = async (userData = {}) => {
  const { name, email, password, age, role, mobileNumber } = userData;
  const user = await User.create({
    name,
    email,
    password,
    age,
    ...(role !== undefined ? { role } : {}),
    ...(mobileNumber !== undefined ? { mobileNumber } : {}),
  });
  return user;
};

// Fetch all users from DB
const getAllUsersService = async () => {
  return await User.find().sort({ createdAt: -1 });
};

// Fetch single user by ID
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

// Update user details in DB using save() so validators and hooks run
const updateUserService = async (id, updateData) => {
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
    throw createHttpError('No valid fields provided for update', 400);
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

// Delete user from DB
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
  createUserService,
  getAllUsersService,
  getUserByIdService,
  updateUserService,
  deleteUserService,
};