const mongoose = require('mongoose');
const Request = require('../model/requestschema');
const User = require('../model/userschema');

const REVIEWER_ROLES = ['ADMIN'];
const ALLOWED_UPDATE_FIELDS = ['loanType', 'amount', 'tenureMonths', 'purpose'];

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const ensureValidObjectId = (id, label = 'request id') => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError(`Invalid ${label}`, 400);
  }
};

/**
 * Load a request owned by userId and verify it is still PENDING.
 */
const getOwnedPendingRequest = async (requestId, userId) => {
  ensureValidObjectId(requestId, 'request id');

  const request = await Request.findById(requestId);
  if (!request) {
    throw createHttpError('Request not found', 404);
  }

  if (!request.user.equals(userId)) {
    throw createHttpError('Access denied: only the owner can edit or cancel this request', 403);
  }

  if (request.status !== 'PENDING') {
    throw createHttpError(`Request is already ${request.status} and cannot be changed`, 409);
  }

  return request;
};

/**
 * Create a new loan request for the authenticated user.
 */
const createRequestService = async (userId, payload = {}) => {
  const { loanType, amount, tenureMonths, purpose } = payload;

  return Request.create({
    user: userId,
    loanType,
    amount,
    tenureMonths,
    purpose,
  });
};

/**
 * Fetch all loan requests belonging to a specific user.
 */
const getRequestsByUserService = async (userId, verifyUserExists = false) => {
  if (verifyUserExists) {
    ensureValidObjectId(userId, 'user id');
    const userExists = await User.exists({ _id: userId });
    if (!userExists) {
      throw createHttpError('User not found', 404);
    }
  }

  return Request.find({ user: userId })
    .populate('user', 'name email role')
    .populate('reviewedBy', 'name email')
    .sort({ createdAt: -1 });
};

/**
 * Fetch all loan requests (with optional status/loanType filters).
 */
const getAllRequestsService = async ({ status, loanType } = {}) => {
  const filter = {};
  if (status) filter.status = String(status).toUpperCase();
  if (loanType) filter.loanType = String(loanType).toUpperCase();

  return Request.find(filter)
    .populate('user', 'name email role')
    .populate('reviewedBy', 'name email')
    .sort({ createdAt: -1 });
};

/**
 * Fetch a single loan request if the caller is the owner or an ADMIN.
 */
const getRequestByIdService = async (requestId, currentUser) => {
  ensureValidObjectId(requestId, 'request id');

  const request = await Request.findById(requestId)
    .populate('user', 'name email role')
    .populate('reviewedBy', 'name email');

  if (!request) {
    throw createHttpError('Request not found', 404);
  }

  const isOwner = Boolean(request.user && request.user._id.equals(currentUser._id));
  const isReviewer = REVIEWER_ROLES.includes(currentUser.role);

  if (!isOwner && !isReviewer) {
    throw createHttpError('Access denied: you can only access your own requests', 403);
  }

  return request;
};

/**
 * Update editable fields on a user's own PENDING loan request.
 */
const updateRequestService = async (requestId, userId, payload) => {
  const request = await getOwnedPendingRequest(requestId, userId);

  if (
    !payload ||
    typeof payload !== 'object' ||
    Array.isArray(payload) ||
    Object.keys(payload).length === 0
  ) {
    throw createHttpError('No fields provided to update', 400);
  }

  const keys = Object.keys(payload);
  const hasDisallowedKey = keys.some((key) => !ALLOWED_UPDATE_FIELDS.includes(key));
  if (hasDisallowedKey) {
    throw createHttpError(
      'Only loanType, amount, tenureMonths and purpose can be edited',
      400
    );
  }

  keys.forEach((key) => {
    request[key] = payload[key];
  });

  await request.save();
  return request;
};

/**
 * Cancel a user's own PENDING loan request.
 */
const cancelRequestService = async (requestId, userId) => {
  const request = await getOwnedPendingRequest(requestId, userId);
  request.status = 'CANCELLED';
  await request.save();
  return request;
};

/**
 * Approve or reject a PENDING loan request as an ADMIN.
 */
const reviewRequestService = async (requestId, reviewerId, payload = {}) => {
  ensureValidObjectId(requestId, 'request id');

  const request = await Request.findById(requestId);
  if (!request) {
    throw createHttpError('Request not found', 404);
  }

  if (request.status !== 'PENDING') {
    throw createHttpError(`Request is already ${request.status} and cannot be changed`, 409);
  }

  const { status, remarks } = payload;
  const normalizedStatus = typeof status === 'string' ? status.trim().toUpperCase() : '';
  if (!['APPROVED', 'REJECTED'].includes(normalizedStatus)) {
    throw createHttpError('Status must be APPROVED or REJECTED', 400);
  }

  const trimmedRemarks = typeof remarks === 'string' ? remarks.trim() : '';
  if (normalizedStatus === 'REJECTED' && !trimmedRemarks) {
    throw createHttpError('Remarks are required when rejecting a request', 400);
  }

  request.status = normalizedStatus;
  request.reviewedBy = reviewerId;
  request.reviewedAt = new Date();
  if (trimmedRemarks) {
    request.remarks = trimmedRemarks;
  }

  await request.save();
  return request;
};

module.exports = {
  createRequestService,
  getRequestsByUserService,
  getAllRequestsService,
  getRequestByIdService,
  updateRequestService,
  cancelRequestService,
  reviewRequestService,
};
