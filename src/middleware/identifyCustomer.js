const { Customer } = require('../models');
const { generateGuestToken } = require('../utils/generators');
const catchAsync = require('../utils/catchAsync');


const identifyCustomer = catchAsync(async (req, res, next) => {
  const incomingToken = req.headers['x-guest-token'];

  let customer = null;

  if (incomingToken) {
    customer = await Customer.findOne({ where: { guestToken: incomingToken } });
  }

  if (!customer) {
    const guestToken = generateGuestToken();
    customer = await Customer.create({
      name: 'Guest',
      type: 'guest',
      guestToken,
    });
    res.setHeader('x-guest-token', guestToken);
  } else {
    res.setHeader('x-guest-token', customer.guestToken);
  }

  req.customer = customer;
  next();
});

module.exports = identifyCustomer;
