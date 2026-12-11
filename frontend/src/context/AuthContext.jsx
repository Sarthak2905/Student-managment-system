// context/AuthContext.jsx
// Stores the logged-in admin and exposes login / register / logout to the whole app.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TOKEN_KEY } from '../services/api';
import { getMeApi, loginApi, registerApi } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true); // true while we check the saved token

  // On first load: if a token is saved, ask the backend who we are
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    getMeApi()
      .then((data) => setAdmin(data.admin))
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setAdmin(null);
  }, []);

  // The Axios interceptor fires this event when the token expires
  useEffect(() => {
    window.addEventListener('auth:logout', logout);
    return () => window.removeEventListener('auth:logout', logout);
  }, [logout]);

  const saveSession = (data) => {
    localStorage.setItem(TOKEN_KEY, data.token);
    setAdmin(data.admin);
    return data;
  };

  const login = async (email, password) => saveSession(await loginApi({ email, password }));
  const register = async (name, email, password) => saveSession(await registerApi({ name, email, password }));

  return (
    <AuthContext.Provider value={{ admin, setAdmin, loading, login, register, logout, isAuthenticated: !!admin }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
