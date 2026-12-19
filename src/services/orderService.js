const {
  sequelize,
  Cart,
  CartItem,
  Product,
  Order,
  OrderItem,
  Table,
  Customer,
} = require("../models");
const AppError = require("../utils/AppError");
const { generateOrderNumber } = require("../utils/generators");
const { applyStockChange } = require("./inventoryService");

// Valid order status transitions. Keys are current status, values are allowed next statuses.
const ORDER_STATUS_TRANSITIONS = {
  Waiting: ["Preparing", "Cancelled"],
  Preparing: ["Ready", "Cancelled"],
  Ready: ["Completed"],
  Completed: [],
  Cancelled: [],
};

async function createOrderFromCart({ customerId, tableId, note }) {
  return sequelize.transaction(async (t) => {
    // 1. Validate customer
    const customer = await Customer.findByPk(customerId, { transaction: t });
    if (!customer) throw new AppError("Customer not found", 404);

    // 2. Validate table
    let table = null;
    if (tableId) {
      table = await Table.findByPk(tableId, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!table) throw new AppError("Table not found", 404);
      if (table.status === "inactive")
        throw new AppError("This table is not available", 400);
    }

    // 3. Validate cart
    const cart = await Cart.findOne({
      where: { customerId, status: "active" },
      include: [{ model: CartItem, as: "items" }],
      transaction: t,
    });

    if (!cart || !cart.items || cart.items.length === 0) {
      throw new AppError("Your cart is empty", 400);
    }

    let subtotal = 0;
    const itemsWithProducts = [];

    // 4. Check product stock for every cart item
    for (const item of cart.items) {
      const product = await Product.findByPk(item.productId, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!product) throw new AppError(`Product no longer exists`, 404);
      if (product.status !== "active")
        throw new AppError(`'${product.name}' is no longer available`, 400);
      if (product.stock < item.quantity) {
        throw new AppError(`Insufficient stock for '${product.name}'`, 400);
      }
      subtotal += Number(item.subtotal);
      itemsWithProducts.push({ item, product });
    }

    const discount = 0;
    const tax = 0;
    const totalAmount = subtotal - discount + tax;

    // 5. Create order
    const order = await Order.create(
      {
        orderNumber: generateOrderNumber(),
        customerId,
        tableId: tableId || null,
        subtotal,
        discount,
        tax,
        totalAmount,
        paymentStatus: "Pending",
        orderStatus: "Waiting",
        note: note || null,
      },
      { transaction: t },
    );

    // 6. Create order items (snapshotting product name & price) & 7/8. reduce stock + inventory transactions
    for (const { item, product } of itemsWithProducts) {
      await OrderItem.create(
        {
          orderId: order.id,
          productId: product.id,
          productName: product.name,
          price: product.price,
          quantity: item.quantity,
          subtotal: item.subtotal,
        },
        { transaction: t },
      );

      await applyStockChange({
        productId: product.id,
        delta: -item.quantity,
        type: "sale",
        reason: `Order ${order.orderNumber}`,
        transaction: t,
      });
    }

    // 9. Clear cart
    await CartItem.destroy({ where: { cartId: cart.id }, transaction: t });
    cart.status = "ordered";
    await cart.save({ transaction: t });

    // 10. Mark table as occupied
    if (table) {
      table.status = "occupied";
      await table.save({ transaction: t });
    }

    // 11. Return full order details
    return getOrderById(order.id, t);
  });
}

async function getOrderById(orderId, transaction) {
  const order = await Order.findByPk(orderId, {
    include: [
      { model: OrderItem, as: "items" },
      { association: "table" },
      { association: "customer" },
      { association: "payment" },
    ],
    transaction,
  });
  if (!order) throw new AppError("Order not found", 404);
  return order;
}

async function updateOrderStatus(orderId, newStatus) {
  return sequelize.transaction(async (t) => {
    const order = await Order.findByPk(orderId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!order) throw new AppError("Order not found", 404);

    const allowedNext = ORDER_STATUS_TRANSITIONS[order.orderStatus] || [];
    if (!allowedNext.includes(newStatus)) {
      throw new AppError(
        `Cannot change order status from '${order.orderStatus}' to '${newStatus}'`,
        400,
      );
    }

    order.orderStatus = newStatus;
    await order.save({ transaction: t });

    // When an order completes or is cancelled, free up the table if no other active order uses it.
    if (
      (newStatus === "Completed" || newStatus === "Cancelled") &&
      order.tableId
    ) {
      const activeOrder = await Order.findOne({
        where: {
          tableId: order.tableId,
          orderStatus: ["Waiting", "Preparing", "Ready"],
        },
        transaction: t,
      });
      if (!activeOrder) {
        await Table.update(
          { status: "available" },
          { where: { id: order.tableId }, transaction: t },
        );
      }
    }

    return getOrderById(order.id, t);
  });
}

async function cancelOrder(orderId) {
  return sequelize.transaction(async (t) => {
    const order = await Order.findByPk(orderId, {
      include: [{ model: OrderItem, as: "items" }],
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!order) throw new AppError("Order not found", 404);

    if (!["Waiting", "Preparing"].includes(order.orderStatus)) {
      throw new AppError(
        `Orders with status '${order.orderStatus}' cannot be cancelled`,
        400,
      );
    }

    // Restock items
    for (const item of order.items) {
      await applyStockChange({
        productId: item.productId,
        delta: item.quantity,
        type: "adjustment",
        reason: `Cancelled order ${order.orderNumber}`,
        transaction: t,
      });
    }

    order.orderStatus = "Cancelled";
    await order.save({ transaction: t });

    if (order.tableId) {
      const activeOrder = await Order.findOne({
        where: {
          tableId: order.tableId,
          orderStatus: ["Waiting", "Preparing", "Ready"],
        },
        transaction: t,
      });
      if (!activeOrder) {
        await Table.update(
          { status: "available" },
          { where: { id: order.tableId }, transaction: t },
        );
      }
    }

    return getOrderById(order.id, t);
  });
}

module.exports = {
  createOrderFromCart,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  ORDER_STATUS_TRANSITIONS,
};
