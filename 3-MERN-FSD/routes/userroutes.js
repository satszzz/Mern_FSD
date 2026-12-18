const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  deleteUser,
  getUserRequests,
} = require('../controller/usercontroller');
const { protect, authorizeRoles } = require('../middle/authmiddleware');

router.get('/', protect, authorizeRoles('ADMIN'), getAllUsers);
router.get('/:id/requests', protect, authorizeRoles('ADMIN'), getUserRequests);
router.get('/:id', protect, authorizeRoles('ADMIN'), getUserById);
router.delete('/:id', protect, authorizeRoles('ADMIN'), deleteUser);

module.exports = router;
