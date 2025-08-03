import { apiRequest } from "./queryClient";
import type { User } from "@shared/schema";

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

// Alias for backward compatibility
export type LoginData = LoginCredentials;

export interface RegisterData {
  username: string;
  email?: string;
  password: string;
  firstName?: string;
  lastName?: string;
  title?: string;
  bio?: string;
  location?: string;
  linkedinUrl?: string;
  skills?: string[];
}

// Local storage keys
const AUTH_TOKEN_KEY = 'auth_token';
const USER_DATA_KEY = 'user_data';

// Token management
export const getAuthToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
};

export const setAuthToken = (token: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AUTH_TOKEN_KEY, token);
};

export const removeAuthToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(USER_DATA_KEY);
};

// User data management
export const getUserData = (): User | null => {
  if (typeof window === 'undefined') return null;
  const userData = localStorage.getItem(USER_DATA_KEY);
  return userData ? JSON.parse(userData) : null;
};

export const setUserData = (user: User): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER_DATA_KEY, JSON.stringify(user));
};

// Auth API calls
export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  try {
    const response = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    
    // Store auth data
    setAuthToken(response.token);
    setUserData(response.user);
    
    return response;
  } catch (error) {
    console.error('Login error:', error);
    throw new Error(error instanceof Error ? error.message : 'Login failed');
  }
};

export const register = async (userData: RegisterData): Promise<AuthResponse> => {
  try {
    const response = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    // Store auth data
    setAuthToken(response.token);
    setUserData(response.user);
    
    return response;
  } catch (error) {
    console.error('Registration error:', error);
    throw new Error(error instanceof Error ? error.message : 'Registration failed');
  }
};

export const logout = (): void => {
  removeAuthToken();
  // Optionally call logout endpoint
  // apiRequest('POST', '/api/auth/logout').catch(console.error);
};

export const getCurrentUser = async (): Promise<User | null> => {
  const token = getAuthToken();
  if (!token) return null;

  try {
    const user = await apiRequest('/api/auth/user');
    setUserData(user);
    return user;
  } catch (error) {
    console.error('Get current user error:', error);
    // If token is invalid, remove it
    if (error instanceof Error && error.message.includes('401')) {
      removeAuthToken();
    }
    return null;
  }
};

export const updateProfile = async (updates: Partial<User>): Promise<User> => {
  try {
    const updatedUser = await apiRequest('/api/users/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    setUserData(updatedUser);
    return updatedUser;
  } catch (error) {
    console.error('Update profile error:', error);
    throw new Error(error instanceof Error ? error.message : 'Profile update failed');
  }
};

// Auth state checks
export const isAuthenticated = (): boolean => {
  return !!getAuthToken();
};

export const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp < currentTime;
  } catch (error) {
    return true; // If we can't parse the token, consider it expired
  }
};

export const shouldRefreshToken = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    // Refresh if token expires in less than 1 hour
    return (payload.exp - currentTime) < 3600;
  } catch (error) {
    return true;
  }
};

// Password validation
export const isValidPassword = (password: string): boolean => {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
  return passwordRegex.test(password);
};

// Email validation
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Username validation
export const isValidUsername = (username: string): boolean => {
  // 3-20 characters, alphanumeric and underscores only
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  return usernameRegex.test(username);
};

// Error handling utilities
export const isUnauthorizedError = (error: Error): boolean => {
  return /^401: .*Unauthorized/.test(error.message);
};

export const handleAuthError = (error: Error): void => {
  if (isUnauthorizedError(error)) {
    removeAuthToken();
    // Redirect to login or show login modal
    window.location.href = '/';
  }
};

// Form validation helpers
export interface ValidationResult {
  isValid: boolean;
  errors: { [key: string]: string };
}

export const validateLoginForm = (credentials: LoginCredentials): ValidationResult => {
  const errors: { [key: string]: string } = {};

  if (!credentials.username.trim()) {
    errors.username = 'Username is required';
  } else if (!isValidUsername(credentials.username)) {
    errors.username = 'Username must be 3-20 characters, alphanumeric and underscores only';
  }

  if (!credentials.password) {
    errors.password = 'Password is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export const validateRegisterForm = (data: RegisterData): ValidationResult => {
  const errors: { [key: string]: string } = {};

  // Username validation
  if (!data.username.trim()) {
    errors.username = 'Username is required';
  } else if (!isValidUsername(data.username)) {
    errors.username = 'Username must be 3-20 characters, alphanumeric and underscores only';
  }

  // Email validation (optional but must be valid if provided)
  if (data.email && !isValidEmail(data.email)) {
    errors.email = 'Please enter a valid email address';
  }

  // Password validation
  if (!data.password) {
    errors.password = 'Password is required';
  } else if (!isValidPassword(data.password)) {
    errors.password = 'Password must be at least 8 characters with uppercase, lowercase, and number';
  }

  // Name validation
  if (data.firstName && data.firstName.length > 50) {
    errors.firstName = 'First name must be less than 50 characters';
  }

  if (data.lastName && data.lastName.length > 50) {
    errors.lastName = 'Last name must be less than 50 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Auto-refresh token functionality
let refreshTokenTimer: NodeJS.Timeout | null = null;

export const startTokenRefreshTimer = (): void => {
  const token = getAuthToken();
  if (!token) return;

  // Clear existing timer
  if (refreshTokenTimer) {
    clearTimeout(refreshTokenTimer);
  }

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const currentTime = Date.now() / 1000;
    const timeUntilRefresh = (payload.exp - currentTime - 3600) * 1000; // Refresh 1 hour before expiry

    if (timeUntilRefresh > 0) {
      refreshTokenTimer = setTimeout(async () => {
        try {
          const user = await getCurrentUser();
          if (user) {
            console.log('Token refreshed successfully');
          }
        } catch (error) {
          console.error('Token refresh failed:', error);
          logout();
        }
      }, timeUntilRefresh);
    }
  } catch (error) {
    console.error('Token refresh timer error:', error);
  }
};

export const stopTokenRefreshTimer = (): void => {
  if (refreshTokenTimer) {
    clearTimeout(refreshTokenTimer);
    refreshTokenTimer = null;
  }
};
