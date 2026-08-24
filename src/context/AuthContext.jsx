import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const USERS_KEY = 'garments_app_users';
const SESSION_KEY = 'garments_app_session';

// One seed super-admin so the manager-approval workflow has somebody able
// to approve new manager sign-ups from day one. Change these credentials
// (or replace this whole file with a real backend) before real use.
const SEED_SUPER_ADMIN = {
  id: 'seed-owner',
  username: 'owner',
  email: 'owner@artboutique.srl',
  password: 'Owner1234',
  role: 'admin',
  status: 'approved',
  verified: true,
  isSuperAdmin: true,
};

function loadUsers() {
  try {
    const raw = JSON.parse(localStorage.getItem(USERS_KEY));
    if (raw && raw.length) return raw;
  } catch { /* ignore */ }
  const seeded = [SEED_SUPER_ADMIN];
  localStorage.setItem(USERS_KEY, JSON.stringify(seeded));
  return seeded;
}
function saveUsers(users) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }
function loadSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}
function genCode() { return String(Math.floor(100000 + Math.random() * 900000)); }

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSession);
  const [authHint, setAuthHint] = useState('signin');
  const [usersVersion, setUsersVersion] = useState(0);

  function setSession(u) {
    const { password, verificationCode, ...safe } = u;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safe));
    setUser(safe);
  }

  // Regular account — email + password only, no auto-login.
  // Caller shows a "thank you, now sign in" screen.
  function signup(email, password) {
    if (!email || !password) throw new Error('Email and password are required.');
    const users = loadUsers();
    if (users.find((u) => u.email === email)) throw new Error('An account with this email already exists.');
    const newUser = { id: Date.now().toString(), email, password, role: 'viewer', status: 'active', verified: true };
    saveUsers([...users, newUser]);
    setUsersVersion((v) => v + 1);
  }

  // Manager account — username + email + strong password.
  // Starts unverified + pending; returns the verification code so the
  // screen can show it (stand-in for a real emailed code).
  function signupManager(username, email, password) {
    if (!username || !email || !password) throw new Error('Username, email, and password are required.');
    if (password.length < 8 || !/[0-9]/.test(password) || !/[A-Za-z]/.test(password)) {
      throw new Error('Password must be at least 8 characters and include both letters and numbers.');
    }
    const users = loadUsers();
    if (users.find((u) => u.username === username)) throw new Error('That username is already taken.');
    if (users.find((u) => u.email === email)) throw new Error('An account with this email already exists.');
    const code = genCode();
    const newUser = { id: Date.now().toString(), username, email, password, role: 'admin', status: 'pending', verified: false, verificationCode: code };
    saveUsers([...users, newUser]);
    setUsersVersion((v) => v + 1);
    return code;
  }

  function verifyManagerEmail(username, code) {
    const users = loadUsers();
    const idx = users.findIndex((u) => u.username === username);
    if (idx === -1) throw new Error('Account not found.');
    if (String(users[idx].verificationCode) !== String(code)) throw new Error('Incorrect verification code.');
    users[idx] = { ...users[idx], verified: true };
    saveUsers(users);
    setUsersVersion((v) => v + 1);
  }

  function login(email, password) {
    const users = loadUsers();
    const found = users.find((u) => u.email === email && u.password === password && u.role !== 'admin');
    if (!found) throw new Error('Incorrect email or password.');
    setSession(found);
  }

  function loginManager(username, password) {
    const users = loadUsers();
    const found = users.find((u) => u.username === username && u.password === password && u.role === 'admin');
    if (!found) throw new Error('Incorrect username or password.');
    if (!found.verified) throw new Error('Please verify your email before signing in.');
    if (found.status !== 'approved') throw new Error('Your account is still pending admin approval.');
    setSession(found);
  }

  function logout(hint = 'signin') {
    localStorage.removeItem(SESSION_KEY);
    setAuthHint(hint);
    setUser(null);
  }

  function pendingManagers() {
    return loadUsers().filter((u) => u.role === 'admin' && !u.isSuperAdmin && u.status === 'pending' && u.verified);
  }
  function approveManager(id) {
    const users = loadUsers();
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return;
    users[idx] = { ...users[idx], status: 'approved' };
    saveUsers(users);
    setUsersVersion((v) => v + 1);
  }

  return (
    <AuthContext.Provider value={{
      user, authHint, usersVersion,
      signup, signupManager, verifyManagerEmail, login, loginManager, logout,
      pendingManagers, approveManager,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }
