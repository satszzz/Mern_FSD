const mongoose = require('mongoose');
const Request = require('../model/requestSchema');

const EDITABLE_FIELDS = ['loanType', 'amount', 'tenureMonths', 'purpose'];

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const ensureValidRequestId = (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw createHttpError('Invalid request id', 400);
  }
};

/**
 * Load a non-discarded request and verify visibility (ADMIN cannot see DRAFTs).
 */
const loadVisibleRequest = async (requestId, currentUser) => {
  ensureValidRequestId(requestId);

  const request = await Request.findOne({
    _id: requestId,
    isDeleted: { $ne: true },
  });

  if (!request) {
    throw createHttpError('Request not found', 404);
  }

  if (currentUser.role === 'ADMIN' && request.status === 'DRAFT') {
    throw createHttpError('Request not found', 404);
  }

  return request;
};

/**
 * Load a visible request and ensure the caller is its owner.
 */
const loadOwnedRequest = async (requestId, currentUser) => {
  const request = await loadVisibleRequest(requestId, currentUser);

  if (!request.user.equals(currentUser._id)) {
    throw createHttpError(
      'Access denied: only the owner can edit, submit, cancel or discard this request',
      403
    );
  }

  return request;
};

const createDraftService = async (userId, payload = {}) => {
  const { loanType, amount, tenureMonths, purpose } = payload;

  return Request.create({
    user: userId,
    loanType,
    amount,
    tenureMonths,
    purpose,
    status: 'DRAFT',
    isDeleted: false,
  });
};

const getMyRequestsService = async (userId) => {
  return Request.find({
    user: userId,
    isDeleted: { $ne: true },
  })
    .populate('user', 'name email role')
    .populate('reviewedBy', 'name email')
    .sort({ createdAt: -1 });
};

const getAllRequestsService = async () => {
  return Request.find({
    status: { $ne: 'DRAFT' },
    isDeleted: { $ne: true },
  })
    .populate('user', 'name email role')
    .populate('reviewedBy', 'name email')
    .sort({ createdAt: -1 });
};

const getRequestByIdService = async (requestId, currentUser) => {
  ensureValidRequestId(requestId);

  const request = await Request.findOne({
    _id: requestId,
    isDeleted: { $ne: true },
  })
    .populate('user', 'name email role')
    .populate('reviewedBy', 'name email');

  if (!request) {
    throw createHttpError('Request not found', 404);
  }

  if (currentUser.role === 'ADMIN' && request.status === 'DRAFT') {
    throw createHttpError('Request not found', 404);
  }

  const isOwner = Boolean(request.user && request.user._id.equals(currentUser._id));
  if (!isOwner && currentUser.role !== 'ADMIN') {
    throw createHttpError('Access denied: you can only access your own requests', 403);
  }

  return request;
};

const editDraftService = async (requestId, currentUser, payload) => {
  const request = await loadOwnedRequest(requestId, currentUser);

  if (request.status !== 'DRAFT') {
    throw createHttpError('Only DRAFT requests can be edited', 409);
  }

  if (
    !payload ||
    typeof payload !== 'object' ||
    Array.isArray(payload) ||
    Object.keys(payload).length === 0
  ) {
    throw createHttpError('No fields provided to update', 400);
  }

  const keys = Object.keys(payload);
  const hasDisallowedKey = keys.some((key) => !EDITABLE_FIELDS.includes(key));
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

const submitDraftService = async (requestId, currentUser) => {
  const request = await loadOwnedRequest(requestId, currentUser);

  if (request.status !== 'DRAFT') {
    throw createHttpError('Only DRAFT requests can be submitted', 409);
  }

  request.status = 'PENDING';
  request.submittedAt = new Date();
  await request.save();
  return request;
};

const discardDraftService = async (requestId, currentUser) => {
  const request = await loadOwnedRequest(requestId, currentUser);

  if (request.status !== 'DRAFT') {
    throw createHttpError('Only DRAFT requests can be discarded', 409);
  }

  request.isDeleted = true;
  request.deletedAt = new Date();
  await request.save();
  return request;
};

const cancelRequestService = async (requestId, currentUser) => {
  const request = await loadOwnedRequest(requestId, currentUser);

  if (request.status !== 'PENDING') {
    throw createHttpError('Only PENDING requests can be cancelled', 409);
  }

  request.status = 'CANCELLED';
  await request.save();
  return request;
};

const decideRequestService = async (requestId, currentUser, payload = {}) => {
  const request = await loadVisibleRequest(requestId, currentUser);

  if (request.status !== 'PENDING') {
    throw createHttpError('Only PENDING requests can be approved or rejected', 409);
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
  request.reviewedBy = currentUser._id;
  request.reviewedAt = new Date();
  if (trimmedRemarks) {
    request.remarks = trimmedRemarks;
  }

  await request.save();
  return request;
};

module.exports = {
  createDraftService,
  getMyRequestsService,
  getAllRequestsService,
  getRequestByIdService,
  editDraftService,
  submitDraftService,
  discardDraftService,
  cancelRequestService,
  decideRequestService,
};
