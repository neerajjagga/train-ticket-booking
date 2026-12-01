import axios from 'axios';

// Always same-origin so the httpOnly session cookie is first-party and sent
// with every request. Vite proxies /api in development; the deployed client
// proxies it with client/vercel.json. Do not point this at another host: a
// SameSite=Lax cookie is not sent on cross-site XHR, which logs users out.
const api = axios.create({
  baseURL: '/api',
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
