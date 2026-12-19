const { verifyToken } = require('../utils/jwt');
const { User } = require('../models');
const identifyCustomer = require('./identifyCustomer');


async function authOrGuest(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;

  if (token) {
    try {
      const decoded = verifyToken(token);
      const user = await User.findByPk(decoded.id, {
        include: [{ association: 'permissions', attributes: ['id', 'name'] }],
      });
      if (user && user.status === 'active') {
        req.user = user;
        return next();
      }
    } catch (err) {
      // fall through to guest identification
    }
  }

  return identifyCustomer(req, res, next);
}

module.exports = authOrGuest;
