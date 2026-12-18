import axiosClient from './axiosClient';

export const createDraft = (payload) => axiosClient.post('/requests', payload);

export const getMyRequests = () => axiosClient.get('/requests/my');

export const getAllRequests = () => axiosClient.get('/requests');

export const getRequestById = (id) => axiosClient.get(`/requests/${id}`);

export const editDraft = (id, payload) => axiosClient.patch(`/requests/${id}`, payload);

export const submitDraft = (id) => axiosClient.patch(`/requests/${id}/submit`);

export const discardDraft = (id) => axiosClient.delete(`/requests/${id}`);

export const cancelRequest = (id) => axiosClient.patch(`/requests/${id}/cancel`);

export const decideRequest = (id, payload) =>
  axiosClient.patch(`/requests/${id}/status`, payload);
