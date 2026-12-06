const crypto = require('crypto');
const store = require('../repositories/store');
const { signToken } = require('../middleware/auth');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const [salt, originalHash] = storedHash.split(':');
  if (!salt || !originalHash) return false;
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const originalBuffer = Buffer.from(originalHash, 'hex');
  if (hashBuffer.length !== originalBuffer.length) return false;
  return crypto.timingSafeEqual(hashBuffer, originalBuffer);
}

function register({ fullName, email, password }) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = store.users.find((u) => u.email === normalizedEmail);
  if (existing) {
    const err = new Error('Email is already registered');
    err.statusCode = 409;
    throw err;
  }

  const user = {
    id: `usr_${crypto.randomBytes(6).toString('hex')}`,
    fullName: String(fullName).trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  store.users.push(user);

  const safeUser = { id: user.id, fullName: user.fullName, email: user.email };
  const token = signToken(safeUser);
  return { user: safeUser, token };
}

function login({ email, password }) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const user = store.users.find((u) => u.email === normalizedEmail);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const safeUser = { id: user.id, fullName: user.fullName, email: user.email };
  const token = signToken(safeUser);
  return { user: safeUser, token };
}

module.exports = { register, login };