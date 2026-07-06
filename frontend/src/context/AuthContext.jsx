import { createContext, useContext, useEffect, useState } from 'react';

import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token') || sessionStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(true);

  const persistSession = (nextToken, nextUser, rememberMe = true) => {
    setToken(nextToken);
    setUser(nextUser);
    const storage = rememberMe ? localStorage : sessionStorage;
    
    // Clear the other storage to prevent conflicts
    if (rememberMe) {
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    
    storage.setItem('token', nextToken);
    storage.setItem('user', JSON.stringify(nextUser));
  };

  const clearSession = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
  };

  const hydrateUser = async () => {
    const storedToken = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (!storedToken) {
      setLoading(false);
      return;
    }

    try {
      const currentUser = await authService.getMe();
      setUser(currentUser);
      const storage = localStorage.getItem('token') ? localStorage : sessionStorage;
      storage.setItem('user', JSON.stringify(currentUser));
    } catch (error) {
      clearSession();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    hydrateUser();
  }, []);

  const login = async (payload, rememberMe = true) => {
    const data = await authService.login(payload);
    persistSession(data.token, data.user, rememberMe);

    const currentUser = await authService.getMe();
    setUser(currentUser);
    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem('user', JSON.stringify(currentUser));
    return currentUser;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    persistSession(data.token, data.user, true);

    const currentUser = await authService.getMe();
    setUser(currentUser);
    localStorage.setItem('user', JSON.stringify(currentUser));
    return currentUser;
  };

  const logout = () => {
    clearSession();
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
