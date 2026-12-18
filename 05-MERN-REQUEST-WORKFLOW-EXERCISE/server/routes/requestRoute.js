const express = require('express');
const router = express.Router();
const {
  createDraft,
  getMyRequests,
  getAllRequests,
  getRequestById,
  editDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decideRequest,
} = require('../controller/requestController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.post('/', protect, authorizeRoles('USER'), createDraft);
router.get('/my', protect, authorizeRoles('USER'), getMyRequests);
router.get('/', protect, authorizeRoles('ADMIN'), getAllRequests);
router.get('/:id', protect, getRequestById);
router.patch('/:id', protect, editDraft);
router.patch('/:id/submit', protect, submitDraft);
router.delete('/:id', protect, discardDraft);
router.patch('/:id/cancel', protect, cancelRequest);
router.patch('/:id/status', protect, authorizeRoles('ADMIN'), decideRequest);

module.exports = router;
