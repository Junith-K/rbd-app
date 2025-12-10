import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, LoginRequest, RegisterRequest } from '../types';
import { authService } from '../services/auth';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  updateFCMToken: (token: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = '@rbd_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from storage on mount
  useEffect(() => {
    loadUser();
  }, []);

  // Check for session invalidation periodically
  useEffect(() => {
    if (!user) return;

    const checkSession = setInterval(async () => {
      const userData = await AsyncStorage.getItem(USER_STORAGE_KEY);
      if (!userData && user) {
        // User was logged in but session was cleared (e.g., by failed refresh)
        setUser(null);
        authService.clearAuthToken();
      }
    }, 1000); // Check every second

    return () => clearInterval(checkSession);
  }, [user]);

  // Periodic token refresh - refresh every 7 days (token expires in 30 days)
  useEffect(() => {
    if (!user) return;

    const refreshToken = async () => {
      try {
        await authService.refreshToken();
      } catch (error) {
        console.error('Failed to refresh token:', error);
        // If refresh fails, just log it - the 401 interceptor will handle it
      }
    };

    // Refresh every 7 days (don't refresh immediately on login)
    const interval = setInterval(refreshToken, 7 * 24 * 60 * 60 * 1000);

    return () => clearInterval(interval);
  }, [user]);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem(USER_STORAGE_KEY);
      if (userData) {
        const parsedUser: User = JSON.parse(userData);
        setUser(parsedUser);
        authService.setAuthToken(parsedUser.token);
      }
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (data: LoginRequest) => {
    const response = await authService.login(data);
    const userData: User = {
      userId: response.userId,
      username: response.username,
      token: response.token,
    };
    
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    authService.setAuthToken(userData.token);
    setUser(userData);
  };

  const register = async (data: RegisterRequest) => {
    const response = await authService.register(data);
    const userData: User = {
      userId: response.userId,
      username: response.username,
      token: response.token,
    };
    
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
    authService.setAuthToken(userData.token);
    setUser(userData);
  };

  const logout = async () => {
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
    authService.clearAuthToken();
    setUser(null);
  };

  const updateFCMToken = async (token: string) => {
    if (!user) return;
    await authService.updateFCMToken(token);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        updateFCMToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
