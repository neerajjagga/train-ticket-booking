import axios from 'axios';

// Same-origin by default so the httpOnly session cookie is sent with every
// request (Vite proxies /api to the API server in development). Deployments
// that serve the API from a different origin can set VITE_API_URL, but that
// requires the API cookie to use SameSite=None; Secure.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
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
