import axiosClient from './axiosClient';

export const register = (payload) => axiosClient.post('/auth/register', payload);

export const login = (payload) => axiosClient.post('/auth/login', payload);

export const me = (config = {}) => axiosClient.get('/auth/me', config);

export const logout = () => axiosClient.post('/auth/logout');
