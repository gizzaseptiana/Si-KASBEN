import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { authApi } from '../services/kasbenService';
import { TOKEN_KEY, USER_KEY } from '../config';

const AuthContext = createContext(null);

const bacaUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(bacaUser);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));

  const login = useCallback(async (username, password) => {
    const res = await authApi.login(username, password);
    // Backend NestJS umumnya mengembalikan access_token; dukung juga nama "token"
    const t = res.access_token || res.token;
    if (!t) throw new Error('Respon login tidak berisi token.');
    const u = res.user || { nama: username };

    localStorage.setItem(TOKEN_KEY, t);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setToken(t);
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, isAuthenticated: Boolean(token), login, logout }),
    [user, token, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>');
  return ctx;
};
