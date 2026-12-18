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

const ensureValidObjectId = (id, label = 'ID') => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError(`Invalid ${label}`, 400);
  }
};

/**
 * Load a request owned by userId and verify it is still PENDING.
 */
const getOwnedPendingRequest = async (requestId, userId, actionLabel) => {
  ensureValidObjectId(requestId, 'request id');

  const request = await Request.findById(requestId);
  if (!request) {
    throw createHttpError('Request not found', 404);
  }

  if (!request.user.equals(userId)) {
    throw createHttpError(`Not authorized to ${actionLabel} this request`, 403);
  }

  if (request.status !== 'PENDING') {
    throw createHttpError(`Only pending requests can be ${actionLabel}ed`, 400);
  }

  return request;
};

/**
 * Create a new loan request for the authenticated user.
 */
const createRequestService = async (userId, payload = {}) => {
  const { loanType, amount, tenureMonths, tenure, purpose } = payload;

  return Request.create({
    user: userId,
    loanType,
    amount,
    tenureMonths: tenureMonths !== undefined ? tenureMonths : tenure,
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
    .populate('reviewedBy', 'name email role')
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
    .populate('reviewedBy', 'name email role')
    .sort({ createdAt: -1 });
};

/**
 * Fetch a single loan request if the caller is the owner or a reviewer role.
 */
const getRequestByIdService = async (requestId, currentUser) => {
  ensureValidObjectId(requestId, 'request id');

  const request = await Request.findById(requestId)
    .populate('user', 'name email role')
    .populate('reviewedBy', 'name email role');

  if (!request) {
    throw createHttpError('Request not found', 404);
  }

  const isOwner = Boolean(request.user && request.user._id.equals(currentUser._id));
  const isReviewer = REVIEWER_ROLES.includes(currentUser.role);

  if (!isOwner && !isReviewer) {
    throw createHttpError('Not authorized to view this request', 403);
  }

  return request;
};

/**
 * Update editable fields on a user's own PENDING loan request.
 */
const updateRequestService = async (requestId, userId, payload = {}) => {
  const request = await getOwnedPendingRequest(requestId, userId, 'update');

  let hasUpdates = false;
  ALLOWED_UPDATE_FIELDS.forEach((field) => {
    if (payload[field] !== undefined) {
      request[field] = payload[field];
      hasUpdates = true;
    }
  });

  if (payload.tenureMonths === undefined && payload.tenure !== undefined) {
    request.tenureMonths = payload.tenure;
    hasUpdates = true;
  }

  if (!hasUpdates) {
    throw createHttpError('No valid fields provided for update', 400);
  }

  await request.save();
  return request;
};

/**
 * Cancel a user's own PENDING loan request.
 */
const cancelRequestService = async (requestId, userId) => {
  const request = await getOwnedPendingRequest(requestId, userId, 'cancel');
  request.status = 'CANCELLED';
  await request.save();
  return request;
};

/**
 * Approve or reject a PENDING loan request as an ADMIN.
 */
const reviewRequestService = async (requestId, reviewerId, payload = {}) => {
  ensureValidObjectId(requestId, 'request id');

  const { status, remarks } = payload;
  const normalizedStatus = status ? String(status).toUpperCase() : '';
  if (!['APPROVED', 'REJECTED'].includes(normalizedStatus)) {
    throw createHttpError('Status must be APPROVED or REJECTED', 400);
  }

  const trimmedRemarks = remarks ? String(remarks).trim() : '';
  if (normalizedStatus === 'REJECTED' && !trimmedRemarks) {
    throw createHttpError('Remarks are required when rejecting a request', 400);
  }

  const request = await Request.findById(requestId);
  if (!request) {
    throw createHttpError('Request not found', 404);
  }

  if (request.status !== 'PENDING') {
    throw createHttpError('Only pending requests can be reviewed', 400);
  }

  request.status = normalizedStatus;
  request.reviewedBy = reviewerId;
  request.reviewedAt = new Date();
  request.remarks = trimmedRemarks;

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
