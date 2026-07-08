import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

// Request Interceptor: Inject JWT token into headers
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ojt_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Global error interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    return response.data; // Return raw REST data (matches custom JSON format)
  },
  (error) => {
    const originalRequest = error.config;
    
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;

      // Handle 401 Unauthorized (Expired or Missing Token)
      if (status === 401 && !originalRequest._retry) {
        localStorage.removeItem('ojt_token');
        localStorage.removeItem('ojt_user');
        
        // Prevent infinite loops and only toast on valid token expiries
        if (window.location.pathname !== (process.env.PUBLIC_URL + '/login')) {
          toast.error('Session expired. Please log in again.');
          window.location.href = process.env.PUBLIC_URL + '/login?expired=true';
        }
      } 
      // Handle 403 Forbidden (Insufficient Roles)
      else if (status === 403) {
        toast.error(data.message || 'You do not have permission to perform this action.');
      } 
      // Handle 500 Internal Server Error
      else if (status >= 500) {
        toast.error('A server error occurred. Please try again later.');
      } 
      // Handle other validation or bad requests
      else if (data && data.message) {
        if (data.errors && typeof data.errors === 'object') {
          const firstError = Object.values(data.errors)[0];
          toast.error(Array.isArray(firstError) ? firstError[0] : firstError);
        } else {
          toast.error(data.message);
        }
      }
    } else {
      toast.error('Cannot connect to the server. Please check your network connection.');
    }
    
    return Promise.reject(error);
  }
);

export default axiosInstance;
