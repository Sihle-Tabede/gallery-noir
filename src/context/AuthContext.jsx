// src/context/AuthContext.jsx
/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect, useContext } from 'react';
import { getCurrentUser, loginUser, registerUser, logoutUser, verifyCode } from '../api/services';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      localStorage.removeItem('gallery-noir:token'); // Retire pre-verification persistent sessions.
      const token = sessionStorage.getItem('gallery-noir:token');

      if (token) {
        try {
          const currentUser = await getCurrentUser();
          setUser(currentUser);
        } catch (error) {
          if (error.response?.status === 401) sessionStorage.removeItem('gallery-noir:token');
          setUser(null);
        }
      }

      setLoading(false);
    };

    initializeAuth();
  }, []);

  useEffect(() => {
    const expire = () => setUser(null);
    window.addEventListener('gallery-noir:session-expired', expire);
    return () => window.removeEventListener('gallery-noir:session-expired', expire);
  }, []);

  const login = async (email, password) => {
    const userData = await loginUser(email, password);
    if (!userData.requires_otp) setUser(userData);
    return userData;
  };

  const register = async (email, password, fullName, phone) => {
    const userData = await registerUser(email, password, fullName, phone);
    if (!userData.requires_otp) setUser(userData);
    return userData;
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser, verify: async (id, code, password) => { const u = await verifyCode(id, code, password); setUser(u); return u; } }}>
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

export default AuthContext;
