const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserRequests,
} = require('../controller/usercontroller');
const {
  protect,
  authorizeRoles,
  allowSelfOrRoles,
} = require('../middle/authmiddleware');

router.get('/', protect, authorizeRoles('admin', 'moderator'), getAllUsers);
router.get('/:id/requests', protect, authorizeRoles('admin', 'moderator'), getUserRequests);
router.get('/:id', protect, allowSelfOrRoles('admin', 'moderator'), getUserById);
router.put('/:id', protect, allowSelfOrRoles('admin'), updateUser);
router.patch('/:id', protect, allowSelfOrRoles('admin'), updateUser);
router.delete('/:id', protect, authorizeRoles('admin'), deleteUser);

module.exports = router;
