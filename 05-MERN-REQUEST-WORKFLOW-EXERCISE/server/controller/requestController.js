const requestServices = require('../service/requestServices');

const createDraft = async (req, res, next) => {
  try {
    const request = await requestServices.createDraftService(req.user._id, req.body);
    return res.status(201).json({
      success: true,
      message: 'Draft created successfully',
      data: request,
    });
  } catch (error) {
    return next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const requests = await requestServices.getMyRequestsService(req.user._id);
    return res.status(200).json({
      success: true,
      message: 'Requests fetched successfully',
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    return next(error);
  }
};

const getAllRequests = async (req, res, next) => {
  try {
    const requests = await requestServices.getAllRequestsService();
    return res.status(200).json({
      success: true,
      message: 'Requests fetched successfully',
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    return next(error);
  }
};

const getRequestById = async (req, res, next) => {
  try {
    const request = await requestServices.getRequestByIdService(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: 'Request fetched successfully',
      data: request,
    });
  } catch (error) {
    return next(error);
  }
};

const editDraft = async (req, res, next) => {
  try {
    const request = await requestServices.editDraftService(
      req.params.id,
      req.user,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: 'Draft updated successfully',
      data: request,
    });
  } catch (error) {
    return next(error);
  }
};

const submitDraft = async (req, res, next) => {
  try {
    const request = await requestServices.submitDraftService(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: 'Request submitted successfully',
      data: request,
    });
  } catch (error) {
    return next(error);
  }
};

const discardDraft = async (req, res, next) => {
  try {
    const request = await requestServices.discardDraftService(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: 'Draft discarded successfully',
      data: request,
    });
  } catch (error) {
    return next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    const request = await requestServices.cancelRequestService(req.params.id, req.user);
    return res.status(200).json({
      success: true,
      message: 'Request cancelled successfully',
      data: request,
    });
  } catch (error) {
    return next(error);
  }
};

const decideRequest = async (req, res, next) => {
  try {
    const request = await requestServices.decideRequestService(
      req.params.id,
      req.user,
      req.body
    );
    const message =
      request.status === 'APPROVED'
        ? 'Request approved successfully'
        : 'Request rejected successfully';
    return res.status(200).json({
      success: true,
      message,
      data: request,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createDraft,
  getMyRequests,
  getAllRequests,
  getRequestById,
  editDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decideRequest,
};
