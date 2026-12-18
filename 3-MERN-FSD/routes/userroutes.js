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

router.get('/', protect, authorizeRoles('ADMIN'), getAllUsers);
router.get('/:id/requests', protect, authorizeRoles('ADMIN'), getUserRequests);
router.get('/:id', protect, allowSelfOrRoles('ADMIN'), getUserById);
router.put('/:id', protect, allowSelfOrRoles('ADMIN'), updateUser);
router.patch('/:id', protect, allowSelfOrRoles('ADMIN'), updateUser);
router.delete('/:id', protect, authorizeRoles('ADMIN'), deleteUser);

module.exports = router;
