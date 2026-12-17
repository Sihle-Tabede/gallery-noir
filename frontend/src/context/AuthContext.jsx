/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { SESSION_EXPIRED_EVENT, session } from '../api/client';
import { getCurrentUser, loginUser, logoutUser, registerUser, verifyCode } from '../api/services';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Only a stored session needs checking; without one there is nothing to load.
  const [loading, setLoading] = useState(() => Boolean(session.get()));

  useEffect(() => {
    localStorage.removeItem('gallery-noir:token'); // Retire legacy persistent sessions.
    if (!session.get()) return undefined;

    let active = true;
    getCurrentUser()
      .then((currentUser) => active && setUser(currentUser))
      .catch((error) => {
        if (error.response?.status === 401) session.clear();
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const expire = () => setUser(null);
    window.addEventListener(SESSION_EXPIRED_EVENT, expire);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, expire);
  }, []);

  const value = useMemo(() => {
    // Login and registration return an OTP challenge unless the server signs the user in directly.
    const acceptUnlessChallenge = (result) => {
      if (!result.requires_otp) setUser(result);
      return result;
    };

    return {
      user,
      loading,
      setUser,
      login: async (email, password) => acceptUnlessChallenge(await loginUser(email, password)),
      register: async (email, password, fullName, phone) =>
        acceptUnlessChallenge(await registerUser(email, password, fullName, phone)),
      verify: async (challengeId, code, newPassword) => {
        const verifiedUser = await verifyCode(challengeId, code, newPassword);
        setUser(verifiedUser);
        return verifiedUser;
      },
      logout: async () => {
        await logoutUser();
        setUser(null);
      },
    };
  }, [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}

export default AuthContext;
