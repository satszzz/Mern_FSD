const requestService = require('../service/requestservice');

const createRequest = async (req, res, next) => {
  try {
    const request = await requestService.createRequestService(req.user._id, req.body);
    res.status(201).json({
      success: true,
      message: 'Loan request created successfully',
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    const requests = await requestService.getRequestsByUserService(req.user._id);
    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

const getRequestById = async (req, res, next) => {
  try {
    const request = await requestService.getRequestByIdService(req.params.id, req.user);
    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

const updateRequest = async (req, res, next) => {
  try {
    const request = await requestService.updateRequestService(
      req.params.id,
      req.user._id,
      req.body
    );
    res.status(200).json({
      success: true,
      message: 'Loan request updated successfully',
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    const request = await requestService.cancelRequestService(req.params.id, req.user._id);
    res.status(200).json({
      success: true,
      message: 'Loan request cancelled successfully',
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

const getAllRequests = async (req, res, next) => {
  try {
    const requests = await requestService.getAllRequestsService(req.query);
    res.status(200).json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

const reviewRequest = async (req, res, next) => {
  try {
    const request = await requestService.reviewRequestService(
      req.params.id,
      req.user._id,
      req.body
    );
    res.status(200).json({
      success: true,
      message: `Loan request ${request.status.toLowerCase()} successfully`,
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  getAllRequests,
  reviewRequest,
};
