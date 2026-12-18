const userService = require('../service/userservice');
const requestService = require('../service/requestservice');

const ALLOWED_UPDATE_FIELDS = [
  'name',
  'age',
  'email',
  'password',
  'mobileNumber',
  'role',
];

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsersService();
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserByIdService(req.params.id);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const body = req.body || {};

    if (
      req.user.role !== 'ADMIN' &&
      Object.prototype.hasOwnProperty.call(body, 'role')
    ) {
      return res.status(403).json({
        success: false,
        message: 'Only admin can update user role',
      });
    }

    const updateData = {};
    ALLOWED_UPDATE_FIELDS.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        updateData[field] = body[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update',
      });
    }

    const updatedUser = await userService.updateUserService(
      req.params.id,
      updateData
    );

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUserService(req.params.id);
    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

const getUserRequests = async (req, res, next) => {
  try {
    const requests = await requestService.getRequestsByUserService(req.params.id, true);
    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserRequests,
};
