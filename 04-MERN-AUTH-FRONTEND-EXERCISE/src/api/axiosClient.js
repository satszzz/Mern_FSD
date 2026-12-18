import axios from 'axios';

const axiosClient = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

let unauthorizedHandler = null;

export const registerUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
};

const shouldSkipAuthRedirect = (config = {}) => {
  if (config.skipAuthRedirect) return true;
  const url = config.url || '';
  return (
    url.includes('/auth/login') ||
    url.includes('/auth/register') ||
    url.includes('/auth/logout')
  );
};

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401 && !shouldSkipAuthRedirect(error.config) && unauthorizedHandler) {
      const backendMessage = error.response?.data?.message;
      const notice =
        backendMessage === 'Invalid token'
          ? 'Invalid token'
          : 'Session expired. Please log in again.';
      unauthorizedHandler(notice);
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
