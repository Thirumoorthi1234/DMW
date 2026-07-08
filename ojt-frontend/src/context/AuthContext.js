import React, { createContext, useState, useEffect, useContext } from 'react';
import { authAPI } from '../api/auth';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user and token from localStorage on boot
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('ojt_token');
      const storedUser = localStorage.getItem('ojt_user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
        
        // Optionally fetch fresh profile info in background
        try {
          const res = await authAPI.me();
          if (res.success && res.data) {
            localStorage.setItem('ojt_user', JSON.stringify(res.data));
            setUser(res.data);
          }
        } catch (err) {
          console.error("Token verification failed:", err);
          // 401 is handled automatically by Axios interceptor
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await authAPI.login(email, password);
      
      if (res.success && res.data) {
        const { token: jwtToken, user: userData } = res.data;
        
        localStorage.setItem('ojt_token', jwtToken);
        localStorage.setItem('ojt_user', JSON.stringify(userData));
        
        setToken(jwtToken);
        setUser(userData);
        
        toast.success(res.message || 'Login successful!');
        
        // Role-based redirection
        redirectUser(userData.role);
        return { success: true };
      } else {
        toast.error(res.message || 'Login failed.');
        return { success: false, message: res.message };
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed. Please check your credentials.';
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authAPI.logout();
    } catch (err) {
      console.warn("Logout request failed on server:", err);
    } finally {
      localStorage.removeItem('ojt_token');
      localStorage.removeItem('ojt_user');
      setToken(null);
      setUser(null);
      setLoading(false);
      toast.success('Successfully logged out.');
      window.location.href = process.env.PUBLIC_URL + '/login';
    }
  };

  const updateUserProfile = (updatedUser) => {
    const freshUser = { ...user, ...updatedUser };
    localStorage.setItem('ojt_user', JSON.stringify(freshUser));
    setUser(freshUser);
  };

  const redirectUser = (role) => {
    const base = process.env.PUBLIC_URL || '';
    switch (role) {
      case 'admin':
        window.location.href = base + '/admin/dashboard';
        break;
      case 'manager':
        window.location.href = base + '/manager/dashboard';
        break;
      case 'trainer':
        window.location.href = base + '/trainer/dashboard';
        break;
      case 'user':
      default:
        window.location.href = base + '/user/dashboard';
        break;
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUserProfile, redirectUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
