const express = require('express');
const router = express.Router();
const {
  register,
  login,
  logout,
  getCurrentUser,
  changePassword,
} = require('../controller/authcontroller');
const { protect } = require('../middle/authmiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', protect, logout);
router.get('/me', protect, getCurrentUser);
router.patch('/change-password', protect, changePassword);

module.exports = router;
