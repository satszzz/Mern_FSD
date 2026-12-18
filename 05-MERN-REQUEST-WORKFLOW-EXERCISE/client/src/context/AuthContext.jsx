import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import * as authApi from '../api/authApi';
import { registerUnauthorizedHandler } from '../api/axiosClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const navigate = useNavigate();

  const restoreSession = useCallback(async () => {
    try {
      const response = await authApi.me({ skipAuthRedirect: true });
      const fetched = response.data?.data ?? null;
      setUser(fetched);
      setStatus(fetched ? 'authenticated' : 'guest');
    } catch {
      setUser(null);
      setStatus('guest');
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    return registerUnauthorizedHandler((message) => {
      setUser(null);
      setStatus('guest');
      navigate('/login', {
        replace: true,
        state: { errorMessage: message },
      });
    });
  }, [navigate]);

  const register = async (payload) => {
    const response = await authApi.register(payload);
    return response.data;
  };

  const login = async (credentials) => {
    const response = await authApi.login(credentials);
    const loggedInUser = response.data?.data ?? null;
    setUser(loggedInUser);
    setStatus(loggedInUser ? 'authenticated' : 'guest');
    return response.data;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Always clear local auth state even if backend returns 401
    } finally {
      setUser(null);
      setStatus('guest');
    }
  };

  const reloadProfile = async () => {
    const response = await authApi.me();
    const freshUser = response.data?.data ?? null;
    setUser(freshUser);
    setStatus(freshUser ? 'authenticated' : 'guest');
    return response.data;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        register,
        login,
        logout,
        reloadProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
};
