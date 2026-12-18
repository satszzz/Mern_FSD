const userService = require('../service/userservice');
const requestService = require('../service/requestservice');

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsersService();
    res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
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
      message: 'User fetched successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const result = await userService.deleteUserService(req.params.id);
    res.status(200).json({
      success: true,
      message: 'User and their requests deleted successfully',
      deletedRequests: result.deletedRequests,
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
      message: 'Requests fetched successfully',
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
  deleteUser,
  getUserRequests,
};
