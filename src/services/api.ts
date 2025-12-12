import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// Read API URL from expo-constants (works in native builds) or env variable
const API_URL = Constants.expoConfig?.extra?.apiBaseUrl || process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:8080/api';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // Token will be set by AuthContext
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    console.error('API Error Details:');
    console.error('- URL:', error.config?.url);
    console.error('- Method:', error.config?.method);
    console.error('- Base URL:', error.config?.baseURL);
    
    if (error.response) {
      console.error('- Response status:', error.response.status);
      console.error('- Response data:', error.response.data);

      // Handle 401 Unauthorized - try to refresh token
      if (error.response.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          // Queue this request while token is being refreshed
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest.headers['Authorization'] = `Bearer ${token}`;
              return api(originalRequest);
            })
            .catch((err) => {
              return Promise.reject(err);
            });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const token = await AsyncStorage.getItem('authToken');
          if (!token) {
            throw new Error('No token found');
          }
          
          // Try to refresh the token
          const response = await axios.post(
            `${API_URL}/auth/refresh-token`,
            {},
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );

          const newToken = response.data.token;
          await AsyncStorage.setItem('authToken', newToken);
          
          // Update default header
          api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
          originalRequest.headers['Authorization'] = `Bearer ${newToken}`;

          processQueue(null, newToken);
          isRefreshing = false;

          return api(originalRequest);
        } catch (refreshError: any) {
          console.error('Token refresh failed:', refreshError);
          processQueue(refreshError, null);
          isRefreshing = false;
          
          // Token refresh failed - clear auth and force logout
          await AsyncStorage.removeItem('authToken');
          await AsyncStorage.removeItem('@rbd_user');
          
          return Promise.reject({ 
            error: 'Session expired. Please login again.',
            shouldLogout: true 
          });
        }
      }

      return Promise.reject(error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error('- No response received');
      console.error('- Error message:', error.message);
      console.error('- Error code:', error.code);
      return Promise.reject({ error: 'Network error. Please check your connection.' });
    } else {
      // Something else happened
      console.error('- Error:', error.message);
      return Promise.reject({ error: 'An unexpected error occurred.' });
    }
  }
);

export default api;
