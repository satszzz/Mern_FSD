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
router.post('/', protect, authorizeRoles('USER'), createRequest);
router.get('/my', protect, authorizeRoles('USER'), getMyRequests);
router.put('/:id', protect, authorizeRoles('USER'), updateRequest);
router.patch('/:id', protect, authorizeRoles('USER'), updateRequest);
router.patch('/:id/cancel', protect, authorizeRoles('USER'), cancelRequest);

// Admin routes
router.get('/', protect, authorizeRoles('ADMIN'), getAllRequests);
router.patch('/:id/status', protect, authorizeRoles('ADMIN'), reviewRequest);

// Shared route (owner or ADMIN checked in service)
router.get('/:id', protect, getRequestById);

module.exports = router;
