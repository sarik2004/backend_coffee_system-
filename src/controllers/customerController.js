const catchAsync = require("../utils/catchAsync");
const { success } = require("../utils/response");
const AppError = require("../utils/AppError");
const { Customer, Order, OrderItem } = require("../models");

exports.create = catchAsync(async (req, res) => {
  const { name, phone, email } = req.body;
  const customer = await Customer.create({
    name,
    phone,
    email,
    type: "registered",
  });
  return success(res, {
    message: "Customer created successfully",
    data: customer,
    statusCode: 201,
  });
});
//// change for list 
exports.list = catchAsync(async (req, res) => {
  const { type } = req.query;

  const where = {};

  if (type) {
    where.type = type;
  }

  const { rows, count } = await Customer.findAndCountAll({
    where,

    include: [
      {
        model: Order,
        as: "orders",
        required: false,
      },
    ],

    order: [["createdAt", "DESC"]],
  });

  return success(res, {
    message: "Customers fetched successfully",
    data: rows,
    count,
  });
});
exports.getOne = catchAsync(async (req, res) => {
  const customer = await Customer.findByPk(req.params.id);
  if (!customer) throw new AppError("Customer not found", 404);
  return success(res, {
    message: "Customer fetched successfully",
    data: customer,
  });
});

exports.update = catchAsync(async (req, res) => {
  const customer = await Customer.findByPk(req.params.id);
  if (!customer) throw new AppError("Customer not found", 404);
  await customer.update(req.body);
  return success(res, {
    message: "Customer updated successfully",
    data: customer,
  });
});

exports.remove = catchAsync(async (req, res) => {
  const customer = await Customer.findByPk(req.params.id);
  if (!customer) throw new AppError("Customer not found", 404);
  await customer.destroy();
  return success(res, { message: "Customer deleted successfully", data: {} });
});

exports.orderHistory = catchAsync(async (req, res) => {
  const customer = await Customer.findByPk(req.params.id);
  if (!customer) throw new AppError("Customer not found", 404);

  const orders = await Order.findAll({
    where: { customerId: customer.id },
    include: [{ model: OrderItem, as: "items" }],
    order: [["createdAt", "DESC"]],
  });

  return success(res, {
    message: "Customer order history fetched successfully",
    data: orders,
  });
});
