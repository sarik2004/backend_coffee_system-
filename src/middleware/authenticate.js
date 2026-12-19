const { verifyToken } = require('../utils/jwt');
const { User } = require('../models');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

const authenticateToken = catchAsync(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (!token) {
    throw new AppError('Authentication token is missing', 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    throw new AppError('Invalid or expired token', 401);
  }

  const user = await User.findByPk(decoded.id, {
    include: [{ association: 'permissions', attributes: ['id', 'name'] }],
  });

  if (!user) {
    throw new AppError('User belonging to this token no longer exists', 401);
  }

  if (user.status !== 'active') {
    throw new AppError('This account has been disabled', 403);
  }

  req.user = user;
  next();
});

module.exports = authenticateToken;
