const { Op, fn, col, literal } = require("sequelize");
const {
  sequelize,
  Order,
  OrderItem,
  Expense,
  Product,
  Table,
  Customer,
} = require("../models");

function getDateRange(range, startDate, endDate) {
  const now = new Date();
  let start;
  let end = new Date(now);
  end.setHours(23, 59, 59, 999);

  switch (range) {
    case "today":
      start = new Date(now);
      start.setHours(0, 0, 0, 0);
      break;
    case "week": {
      start = new Date(now);
      const day = start.getDay();
      start.setDate(start.getDate() - day);
      start.setHours(0, 0, 0, 0);
      break;
    }
    case "month":
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case "year":
      start = new Date(now.getFullYear(), 0, 1);
      break;
    case "custom":
      start = startDate
        ? new Date(startDate)
        : new Date(now.getFullYear(), now.getMonth(), 1);
      end = endDate ? new Date(endDate) : end;
      end.setHours(23, 59, 59, 999);
      break;
    default:
      start = new Date(now);
      start.setHours(0, 0, 0, 0);
  }
  return { start, end };
}

async function salesReport({ range = "today", startDate, endDate }) {
  const { start, end } = getDateRange(range, startDate, endDate);

  const orders = await Order.findAll({
    where: {
      createdAt: { [Op.between]: [start, end] },
      orderStatus: { [Op.ne]: "Cancelled" },
    },
  });

  const totalSales = orders.reduce((sum, o) => sum + Number(o.totalAmount), 0);
  const totalOrders = orders.length;

  return {
    range,
    startDate: start,
    endDate: end,
    totalSales,
    totalOrders,
    averageOrderValue: totalOrders
      ? Number((totalSales / totalOrders).toFixed(2))
      : 0,
  };
}

async function expensesReport({ range = "monthly" }) {
  const rangeMap = {
    daily: "today",
    weekly: "week",
    monthly: "month",
    yearly: "year",
  };
  const { start, end } = getDateRange(rangeMap[range] || "month");

  const expenses = await Expense.findAll({
    where: { expenseDate: { [Op.between]: [start, end] } },
  });

  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  const byCategory = {};
  for (const e of expenses) {
    byCategory[e.category] = (byCategory[e.category] || 0) + Number(e.amount);
  }

  return {
    range,
    startDate: start,
    endDate: end,
    totalExpenses,
    byCategory,
    count: expenses.length,
  };
}

async function profitReport({ range = "today", startDate, endDate }) {
  const sales = await salesReport({ range, startDate, endDate });
  const { start, end } = getDateRange(range, startDate, endDate);

  const expenses = await Expense.findAll({
    where: { expenseDate: { [Op.between]: [start, end] } },
  });
  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  const profit = sales.totalSales - totalExpenses;

  return {
    range,
    startDate: start,
    endDate: end,
    totalSales: sales.totalSales,
    totalExpenses,
    profit,
  };
}

async function bestSellingProducts({ limit = 10, range = "month" }) {
  const { start, end } = getDateRange(range);

  const results = await OrderItem.findAll({
    attributes: [
      "productId",
      "productName",
      [fn("SUM", col("OrderItem.quantity")), "totalQuantity"],
      [fn("SUM", col("OrderItem.subtotal")), "totalRevenue"],
    ],
    include: [
      {
        association: "Order",
        attributes: [],
        where: {
          createdAt: { [Op.between]: [start, end] },
          orderStatus: { [Op.ne]: "Cancelled" },
        },
      },
    ],
    group: ["productId", "productName"],
    order: [[literal("totalQuantity"), "DESC"]],
    limit,
    subQuery: false,
  });

  return results;
}

async function customerReport() {
  const totalCustomers = await Customer.count();
  const registered = await Customer.count({ where: { type: "registered" } });
  const guests = await Customer.count({ where: { type: "guest" } });

  const topCustomers = await Order.findAll({
    attributes: [
      "customerId",
      [fn("COUNT", col("Order.id")), "orderCount"],
      [fn("SUM", col("totalAmount")), "totalSpent"],
    ],
    where: { orderStatus: { [Op.ne]: "Cancelled" } },
    include: [
      { association: "customer", attributes: ["id", "name", "phone", "type"] },
    ],
    group: ["customerId", "customer.id"],
    order: [[literal("totalSpent"), "DESC"]],
    limit: 10,
    subQuery: false,
  });

  return { totalCustomers, registered, guests, topCustomers };
}

async function dashboard() {
  const { start: todayStart, end: todayEnd } = getDateRange("today");

  const todayOrders = await Order.findAll({
    where: {
      createdAt: { [Op.between]: [todayStart, todayEnd] },
      orderStatus: { [Op.ne]: "Cancelled" },
    },
  });
  const todaysSales = todayOrders.reduce(
    (sum, o) => sum + Number(o.totalAmount),
    0,
  );

  const todaysExpenses = await Expense.sum("amount", {
    where: { expenseDate: { [Op.between]: [todayStart, todayEnd] } },
  });

  const totalCustomers = await Customer.count();
  const availableTables = await Table.count({ where: { status: "available" } });
  const occupiedTables = await Table.count({ where: { status: "occupied" } });

  const lowStockProducts = await Product.findAll({
    where: literal("stock <= lowStockLimit"),
    limit: 10,
  });

  const bestSelling = await bestSellingProducts({ limit: 5, range: "month" });

  const recentOrders = await Order.findAll({
    order: [["createdAt", "DESC"]],
    limit: 10,
    include: [{ association: "table" }, { association: "customer" }],
  });

  return {
    todaysSales,
    todaysOrders: todayOrders.length,
    todaysExpenses: todaysExpenses || 0,
    todaysProfit: todaysSales - (todaysExpenses || 0),
    totalCustomers,
    availableTables,
    occupiedTables,
    lowStockProducts,
    bestSellingProducts: bestSelling,
    recentOrders,
  };
}

module.exports = {
  salesReport,
  expensesReport,
  profitReport,
  bestSellingProducts,
  customerReport,
  dashboard,
  getDateRange,
};
