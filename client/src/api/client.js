import axios from 'axios';

const api = axios.create({
  baseURL: 'https://train-ticket-booking-z5cv.onrender.com/api',
  withCredentials: true,
  timeout: 20000
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthAttempt =
      url.startsWith('/auth/login') ||
      url.startsWith('/auth/register') ||
      url.startsWith('/auth/me');

    if (status === 401 && !isAuthAttempt) {
      window.dispatchEvent(new Event('auth:unauthorized'));
    }

    error.message =
      error.response?.data?.message || error.message || 'Something went wrong';

    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = 'Something went wrong') =>
  error?.response?.data?.message || error?.message || fallback;

export default api;
