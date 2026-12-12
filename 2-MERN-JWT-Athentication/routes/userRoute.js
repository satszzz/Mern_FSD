const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require('../controller/userController');
const {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
} = require('../middleware/authMiddleware');

router.get('/', protect, authorizeRoles('ADMIN'), getAllUsers);
router.get('/:id', protect, ownProfileOrAdmin, getUserById);
router.patch('/:id', protect, ownProfileOrAdmin, updateUser);
router.delete('/:id', protect, authorizeRoles('ADMIN'), deleteUser);

module.exports = router;
