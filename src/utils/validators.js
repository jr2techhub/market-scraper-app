// Shared form validators — used by auth service and UI forms

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validateEmail = (email) =>
  typeof email === 'string' && EMAIL_REGEX.test(email.trim());

// Returns an error message string, or null when valid
export const validatePassword = (password) => {
  if (!password || password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  if (password.length > 72) {
    return 'Password must be at most 72 characters';
  }
  return null;
};

export const validateName = (name) => {
  if (!name || name.trim().length < 2) {
    return 'Name must be at least 2 characters';
  }
  if (name.trim().length > 80) {
    return 'Name must be at most 80 characters';
  }
  return null;
};

// Password strength score 0..4 (for UI meter)
export const passwordStrength = (password = '') => {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score++;
  return score;
};
