import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);
const AUTH_STORAGE_KEY = 'infrasight_auth_user';
const USERS_STORAGE_KEY = 'infrasight_local_users';

function getStored(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStored(AUTH_STORAGE_KEY, null));
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(AUTH_STORAGE_KEY);
  }, [user]);

  function signup({ name, email, password, role = 'OFFICIAL' }) {
    const users = getStored(USERS_STORAGE_KEY, []);
    if (users.some(item => item.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = { id: `USR-${Date.now()}`, name, email, password, role };
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...users, newUser]));
    const sessionUser = { id: newUser.id, name, email, role };
    setUser(sessionUser);
    return sessionUser;
  }

  function login(email, password) {
    const users = getStored(USERS_STORAGE_KEY, []);
    const matched = users.find(item => item.email.toLowerCase() === email.toLowerCase() && item.password === password);
    if (!matched) throw new Error('Email or password is incorrect.');
    const sessionUser = { id: matched.id, name: matched.name, email: matched.email, role: matched.role };
    setUser(sessionUser);
    return sessionUser;
  }

  function logout() { setUser(null); }

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated: Boolean(user), signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export default AuthContext;
