const catchAsync = require("../utils/catchAsync");
const { success } = require("../utils/response");
const AppError = require("../utils/AppError");
const orderService = require("../services/orderService");
const { Order, OrderItem, Table, Customer, Payment } = require("../models");

const fullInclude = [
  { model: OrderItem, as: "items" },
  { association: "table" },
  { association: "customer" },
  { association: "payment" },
];

// --- Customer-facing (public, identified via guest token) ---

exports.createFromCart = catchAsync(async (req, res) => {
  const { tableId, note } = req.body;
  const order = await orderService.createOrderFromCart({
    customerId: req.customer.id,
    tableId,
    note,
  });
  return success(res, {
    message: "Order placed successfully",
    data: order,
    statusCode: 201,
  });
});

// --- Admin / staff facing ---

exports.list = catchAsync(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const where = {};
  if (status) where.orderStatus = status;

  const offset = (Number(page) - 1) * Number(limit);

  const { rows, count } = await Order.findAndCountAll({
    where,
    include: fullInclude,
    order: [["createdAt", "DESC"]],
    limit: Number(limit),
    offset,
  });

  return success(res, {
    message: "Orders fetched successfully",
    data: rows,
    meta: {
      total: count,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(count / limit),
    },
  });
});

// Used by admin/staff (any order) AND customers checking their own order
// status (via authOrGuest middleware — req.user for staff, req.customer for guests).
exports.getOne = catchAsync(async (req, res) => {
  const order = await Order.findByPk(req.params.id, { include: fullInclude });
  if (!order) throw new AppError("Order not found", 404);

  if (!req.user && req.customer && order.customerId !== req.customer.id) {
    throw new AppError("Order not found", 404);
  }

  return success(res, { message: "Order fetched successfully", data: order });
});

exports.getItems = catchAsync(async (req, res) => {
  const order = await Order.findByPk(req.params.id);
  if (!order) throw new AppError("Order not found", 404);
  const items = await OrderItem.findAll({ where: { orderId: order.id } });
  return success(res, {
    message: "Order items fetched successfully",
    data: items,
  });
});

exports.updateStatus = catchAsync(async (req, res) => {
  const order = await orderService.updateOrderStatus(
    req.params.id,
    req.body.status,
  );
  return success(res, {
    message: "Order status updated successfully",
    data: order,
  });
});

exports.cancel = catchAsync(async (req, res) => {
  const order = await orderService.cancelOrder(req.params.id);
  return success(res, { message: "Order cancelled successfully", data: order });
});

exports.receipt = catchAsync(async (req, res) => {
  const order = await Order.findByPk(req.params.id, { include: fullInclude });
  if (!order) throw new AppError("Order not found", 404);

  if (!req.user && req.customer && order.customerId !== req.customer.id) {
    throw new AppError("Order not found", 404);
  }

  const receipt = {
    shopName: "Coffee Management Shop",
    orderNumber: order.orderNumber,
    date: order.createdAt,
    table: order.table ? order.table.tableNumber : null,
    customer: order.customer ? order.customer.name : "Guest",
    items: order.items.map((i) => ({
      productName: i.productName,
      price: i.price,
      quantity: i.quantity,
      subtotal: i.subtotal,
    })),
    subtotal: order.subtotal,
    discount: order.discount,
    tax: order.tax,
    total: order.totalAmount,
    paymentMethod: order.payment ? order.payment.paymentMethod : null,
    paymentStatus: order.paymentStatus,
  };

  return success(res, {
    message: "Receipt fetched successfully",
    data: receipt,
  });
});
