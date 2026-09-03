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

const ROLE_ALIASES = { OFFICIAL: 'OFFICER', ENGINEER: 'INSPECTOR' };

function normalizeRole(role) {
  return ROLE_ALIASES[role] || role || 'OFFICER';
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = getStored(AUTH_STORAGE_KEY, null);
    return stored ? { ...stored, role: normalizeRole(stored.role) } : null;
  });
  const [isLoading] = useState(false);

  useEffect(() => {
    if (user) localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(AUTH_STORAGE_KEY);
  }, [user]);

  function signup({ name, email, password, role = 'OFFICER' }) {
    const cleanName = name.trim();
    const cleanEmail = normalizeEmail(email);
    if (!cleanName || !cleanEmail || password.length < 6) {
      throw new Error('Enter a name, a valid email, and a password of at least 6 characters.');
    }
    const users = getStored(USERS_STORAGE_KEY, []);
    if (users.some(item => normalizeEmail(item.email) === cleanEmail)) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = { id: `USR-${Date.now()}`, name: cleanName, email: cleanEmail, password, role: normalizeRole(role) };
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify([...users, newUser]));
    const sessionUser = { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role };
    setUser(sessionUser);
    return sessionUser;
  }

  function login(email, password) {
    const cleanEmail = normalizeEmail(email);
    const users = getStored(USERS_STORAGE_KEY, []);
    const matched = users.find(item => normalizeEmail(item.email) === cleanEmail && item.password === password);
    if (!matched) throw new Error('Email or password is incorrect.');
    const sessionUser = { id: matched.id, name: matched.name, email: matched.email, role: normalizeRole(matched.role) };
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
