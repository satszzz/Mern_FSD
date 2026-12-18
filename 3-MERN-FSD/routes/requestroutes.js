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

// Admin routes
router.get('/', protect, authorizeRoles('ADMIN'), getAllRequests);
router.patch('/:id/status', protect, authorizeRoles('ADMIN'), reviewRequest);

// Owner-only / shared routes (ownership checked in service so ADMIN gets owner-only 403 on edit/cancel)
router.patch('/:id', protect, updateRequest);
router.patch('/:id/cancel', protect, cancelRequest);
router.get('/:id', protect, getRequestById);

module.exports = router;
