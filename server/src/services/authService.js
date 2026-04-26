const bcrypt = require('bcrypt');
const { prisma } = require('../config/db');
const runtime = require('../config/runtime');
const { httpError } = require('../utils/httpError');
const { generateToken } = require('../utils/generateToken');
const { serializeUser } = require('../utils/serializeUser');
const { addDemoUser, demoUsers } = require('../data/demoStore');

async function createUser({ name, email, password, role = 'CUSTOMER' }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedRole = ['SELLER', 'CUSTOMER'].includes(String(role || '').toUpperCase())
    ? String(role).toUpperCase()
    : 'CUSTOMER';
  const hashedPassword = await bcrypt.hash(password, 10);

  if (runtime.useDb) {
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      throw httpError('An account with this email already exists.', 409);
    }

    const user = await prisma.user.create({
      data: {
        name: String(name || '').trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: normalizedRole,
      },
    });

    return {
      token: generateToken({ userId: user.id, role: user.role }),
      user: serializeUser(user),
    };
  }

  const existingUser = demoUsers.find((user) => user.email === normalizedEmail);
  if (existingUser) {
    throw httpError('An account with this email already exists.', 409);
  }

  const user = addDemoUser({
    name: String(name || '').trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: normalizedRole,
  });

  return {
    token: generateToken({ userId: user.id, role: user.role }),
    user: serializeUser(user),
  };
}

async function loginUser({ email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const user = runtime.useDb
    ? await prisma.user.findUnique({
        where: { email: normalizedEmail },
      })
    : demoUsers.find((item) => item.email === normalizedEmail);

  if (!user) {
    throw httpError('Invalid email or password.', 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    throw httpError('Invalid email or password.', 401);
  }

  return {
    token: generateToken({ userId: user.id, role: user.role }),
    user: serializeUser(user),
  };
}

async function getUserById(userId) {
  if (!runtime.useDb) {
    return serializeUser(demoUsers.find((item) => item.id === userId));
  }

  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

module.exports = {
  createUser,
  loginUser,
  getUserById,
};
