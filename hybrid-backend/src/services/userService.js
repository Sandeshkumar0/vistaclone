const path = require('path');
const bcrypt = require('bcrypt');
const { randomUUID } = require('node:crypto');
const { readData, writeData } = require('../utils/fileHandler');
const { httpError } = require('../utils/httpError');
const { generateToken } = require('../utils/generateToken');
const { canUseMongo } = require('../config/db');

const USERS_FILE = path.join(__dirname, '..', '..', 'data', 'users.json');

function getUserModel() {
  // Imported lazily so file mode keeps working even if mongoose isn't installed yet.
  // eslint-disable-next-line global-require
  const User = require('../models/User');
  return User;
}

function sanitizeUser(user) {
  if (!user) return null;

  const plain = user.toObject ? user.toObject() : { ...user };
  delete plain.password;
  return plain;
}

function normalizeRole(role) {
  const value = String(role || 'customer').toLowerCase();
  if (!['admin', 'seller', 'customer'].includes(value)) {
    throw httpError('Role must be admin, seller, or customer.', 400);
  }
  return value;
}

async function registerUser(payload) {
  const name = String(payload.name || '').trim();
  const email = String(payload.email || '').trim().toLowerCase();
  const password = String(payload.password || '');
  const role = normalizeRole(payload.role);

  if (!name || !email || !password) {
    throw httpError('Name, email, and password are required.', 400);
  }

  if (password.length < 8) {
    throw httpError('Password must be at least 8 characters long.', 400);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  if (canUseMongo()) {
    const User = getUserModel();
    const existing = await User.findOne({ email });

    if (existing) {
      throw httpError('An account with this email already exists.', 409);
    }

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    return {
      token: generateToken({ userId: user.id, role: user.role }),
      user: sanitizeUser(user),
    };
  }

  const users = readData(USERS_FILE);
  const existing = users.find((item) => item.email === email);

  if (existing) {
    throw httpError('An account with this email already exists.', 409);
  }

  const user = {
    id: randomUUID(),
    name,
    email,
    password: hashedPassword,
    role,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  users.push(user);
  writeData(USERS_FILE, users);

  return {
    token: generateToken({ userId: user.id, role: user.role }),
    user: sanitizeUser(user),
  };
}

async function loginUser(payload) {
  const email = String(payload.email || '').trim().toLowerCase();
  const password = String(payload.password || '');

  if (!email || !password) {
    throw httpError('Email and password are required.', 400);
  }

  if (canUseMongo()) {
    const User = getUserModel();
    const user = await User.findOne({ email });

    if (!user) {
      throw httpError('Invalid email or password.', 401);
    }

    const matches = await bcrypt.compare(password, user.password);
    if (!matches) {
      throw httpError('Invalid email or password.', 401);
    }

    return {
      token: generateToken({ userId: user.id, role: user.role }),
      user: sanitizeUser(user),
    };
  }

  const users = readData(USERS_FILE);
  const user = users.find((item) => item.email === email);

  if (!user) {
    throw httpError('Invalid email or password.', 401);
  }

  const matches = await bcrypt.compare(password, user.password);
  if (!matches) {
    throw httpError('Invalid email or password.', 401);
  }

  return {
    token: generateToken({ userId: user.id, role: user.role }),
    user: sanitizeUser(user),
  };
}

async function getUserById(userId) {
  if (canUseMongo()) {
    const User = getUserModel();
    const user = await User.findOne({ id: userId }).select('-password');
    return sanitizeUser(user);
  }

  const users = readData(USERS_FILE);
  return sanitizeUser(users.find((item) => item.id === userId));
}

module.exports = {
  registerUser,
  loginUser,
  getUserById,
};
