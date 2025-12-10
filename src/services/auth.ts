import api from './api';
import { AuthResponse, LoginRequest, RegisterRequest } from '../types';

export const authService = {
  /**
   * Register a new user
   */
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  /**
   * Login existing user
   */
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  /**
   * Update FCM token for push notifications
   */
  updateFCMToken: async (fcmToken: string): Promise<{ success: boolean }> => {
    const response = await api.post<{ success: boolean }>('/auth/update-fcm-token', {
      fcmToken,
    });
    return response.data;
  },

  /**
   * Refresh auth token to extend expiration
   */
  refreshToken: async (): Promise<{ token: string; message: string }> => {
    const response = await api.post<{ token: string; message: string }>('/auth/refresh-token');
    return response.data;
  },

  /**
   * Set authorization header for all requests
   */
  setAuthToken: (token: string) => {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  },

  /**
   * Remove authorization header
   */
  clearAuthToken: () => {
    delete api.defaults.headers.common['Authorization'];
  },
};
