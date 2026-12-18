// Authentication Service — MVP local implementation (localStorage-backed).
// Interface-compatible with a future backend/OAuth integration: swap the
// internals for fetch() calls without touching consumers.

import { validateEmail, validatePassword, validateName } from '../utils/validators';

const USERS_KEY = 'scrapehub_users';
const SESSION_KEY = 'scrapehub_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const DEMO_USER = {
  id: '1',
  name: 'Demo User',
  email: 'demo@example.com',
  password: 'demo123',
};

// --- storage helpers -------------------------------------------------------

const loadUsers = () => {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const users = raw ? JSON.parse(raw) : [];
    // Ensure demo user always exists
    if (!users.some((u) => u.email === DEMO_USER.email)) {
      users.unshift(DEMO_USER);
    }
    return users;
  } catch {
    return [DEMO_USER];
  }
};

const saveUsers = (users) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const stripPassword = ({ password: _pw, ...userData }) => userData;

const setSession = (userData) => {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ user: userData, expiresAt: Date.now() + SESSION_TTL_MS })
  );
};

// --- public API ------------------------------------------------------------

export const authService = {
  async login(email, password) {
    await new Promise((resolve) => setTimeout(resolve, 500));

    if (!validateEmail(email)) {
      throw new Error('Please enter a valid email address');
    }
    if (!password) {
      throw new Error('Password is required');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const users = loadUsers();
    const user = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );

    if (!user) {
      throw new Error('Invalid credentials. Try demo@example.com / demo123');
    }

    const userData = stripPassword(user);
    setSession(userData);
    return userData;
  },

  async register(name, email, password) {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const nameError = validateName(name);
    if (nameError) throw new Error(nameError);

    const emailError = validateEmail(email);
    if (emailError) throw new Error(emailError);

    const passwordError = validatePassword(password);
    if (passwordError) throw new Error(passwordError);

    const normalizedEmail = email.trim().toLowerCase();
    const users = loadUsers();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('User with this email already exists');
    }

    const newUser = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      name: name.trim(),
      email: normalizedEmail,
      password,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    saveUsers(users);

    const userData = stripPassword(newUser);
    setSession(userData);
    return userData;
  },

  // Restore session from storage; returns null if missing or expired
  restoreSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const session = JSON.parse(raw);
      if (!session?.user || Date.now() > session.expiresAt) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return session.user;
    } catch {
      return null;
    }
  },

  async logout() {
    localStorage.removeItem(SESSION_KEY);
    return Promise.resolve();
  },

  // Update profile fields of the logged-in user
  async updateProfile(userId, { name, email }) {
    await new Promise((resolve) => setTimeout(resolve, 400));

    const users = loadUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User not found');

    if (email && email !== users[idx].email) {
      const normalizedEmail = email.trim().toLowerCase();
      if (!validateEmail(normalizedEmail)) {
        throw new Error('Please enter a valid email address');
      }
      if (users.some((u) => u.email.toLowerCase() === normalizedEmail && u.id !== userId)) {
        throw new Error('User with this email already exists');
      }
      users[idx].email = normalizedEmail;
    }
    if (name) {
      const nameError = validateName(name);
      if (nameError) throw new Error(nameError);
      users[idx].name = name.trim();
    }

    saveUsers(users);
    const userData = stripPassword(users[idx]);
    setSession(userData);
    return userData;
  },

  // Change password of the logged-in user
  async changePassword(userId, currentPassword, newPassword) {
    await new Promise((resolve) => setTimeout(resolve, 400));

    const passwordError = validatePassword(newPassword);
    if (passwordError) throw new Error(passwordError);

    const users = loadUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) throw new Error('User not found');
    if (users[idx].password !== currentPassword) {
      throw new Error('Current password is incorrect');
    }

    users[idx].password = newPassword;
    saveUsers(users);
    return true;
  },
};
