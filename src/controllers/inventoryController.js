const catchAsync = require("../utils/catchAsync");
const { success } = require("../utils/response");
const AppError = require("../utils/AppError");
const inventoryService = require("../services/inventoryService");
const { Product, InventoryTransaction } = require("../models");
const { Op } = require("sequelize");

exports.list = catchAsync(async (req, res) => {
  const products = await Product.findAll({ order: [["name", "ASC"]] });
  const withWarnings = products.map((p) => ({
    ...p.toJSON(),
    lowStock: p.stock <= p.lowStockLimit,
  }));
  return success(res, {
    message: "Inventory fetched successfully",
    data: withWarnings,
  });
});

exports.getOne = catchAsync(async (req, res) => {
  const product = await Product.findByPk(req.params.productId);
  if (!product) throw new AppError("Product not found", 404);

  const transactions = await InventoryTransaction.findAll({
    where: { productId: product.id },
    order: [["createdAt", "DESC"]],
    limit: 50,
  });

  return success(res, {
    message: "Inventory detail fetched successfully",
    data: {
      product,
      lowStock: product.stock <= product.lowStockLimit,
      transactions,
    },
  });
});

exports.stockIn = catchAsync(async (req, res) => {
  const { productId, quantity, reason } = req.body;
  if (!productId || !quantity)
    throw new AppError("productId and quantity are required", 422);
  const product = await inventoryService.stockIn({
    productId,
    quantity,
    reason,
    createdBy: req.user.id,
  });
  return success(res, { message: "Stock added successfully", data: product });
});

exports.adjust = catchAsync(async (req, res) => {
  const { productId, newStock, reason } = req.body;
  if (!productId || newStock === undefined)
    throw new AppError("productId and newStock are required", 422);
  const product = await inventoryService.adjustStock({
    productId,
    newStock,
    reason,
    createdBy: req.user.id,
  });
  return success(res, {
    message: "Stock adjusted successfully",
    data: product,
  });
});

exports.transactions = catchAsync(async (req, res) => {
  const { productId, type } = req.query;
  const where = {};
  if (productId) where.productId = productId;
  if (type) where.type = type;

  const transactions = await InventoryTransaction.findAll({
    where,
    include: [{ association: "product", attributes: ["id", "name"] }],
    order: [["createdAt", "DESC"]],
    limit: 200,
  });

  return success(res, {
    message: "Inventory transactions fetched successfully",
    data: transactions,
  });
});
