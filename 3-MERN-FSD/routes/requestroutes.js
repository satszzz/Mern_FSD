const express = require('express');
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  getAllRequests,
  reviewRequest,
} = require('../controller/requestcontroller');
const { protect, authorizeRoles } = require('../middle/authmiddleware');

// User routes
router.post('/', protect, authorizeRoles('user'), createRequest);
router.get('/my', protect, authorizeRoles('user'), getMyRequests);
router.patch('/:id', protect, authorizeRoles('user'), updateRequest);
router.patch('/:id/cancel', protect, authorizeRoles('user'), cancelRequest);

// Admin & Moderator routes
router.get('/', protect, authorizeRoles('admin', 'moderator'), getAllRequests);
router.patch('/:id/status', protect, authorizeRoles('admin', 'moderator'), reviewRequest);

// Shared route (owner, admin, or moderator checked in service)
router.get('/:id', protect, getRequestById);

module.exports = router;
