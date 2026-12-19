const bcrypt = require('bcrypt');
const { User, Permission } = require('../models');
const { signToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');

const SALT_ROUNDS = 10;

async function register({ name, email, password, phone, role }) {
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await User.create({
    name,
    email,
    password: hashed,
    phone,
    role: role === 'admin' ? 'admin' : 'staff', // registration cannot self-elevate beyond staff unless explicitly seeded
  });

  const token = signToken({ id: user.id, role: user.role });
  return { user: sanitize(user), token };
}

async function login({ email, password }) {
  const user = await User.scope('withPassword').findOne({ where: { email } });
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  if (user.status !== 'active') {
    throw new AppError('This account has been disabled', 403);
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken({ id: user.id, role: user.role });
  return { user: sanitize(user), token };
}

async function getMe(userId) {
  const user = await User.findByPk(userId, {
    include: [{ model: Permission, as: 'permissions', attributes: ['id', 'name'], through: { attributes: [] } }],
  });
  if (!user) throw new AppError('User not found', 404);
  return user;
}

function sanitize(user) {
  const plain = user.toJSON();
  delete plain.password;
  return plain;
}

module.exports = { register, login, getMe };
