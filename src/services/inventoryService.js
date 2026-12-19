const { Product, InventoryTransaction, sequelize } = require("../models");
const AppError = require("../utils/AppError");


async function applyStockChange({
  productId,
  delta,
  type,
  reason,
  createdBy,
  transaction,
}) {
  const t = transaction || (await sequelize.transaction());
  const ownTransaction = !transaction;

  try {
    const product = await Product.findByPk(productId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });
    if (!product) {
      throw new AppError("Product not found", 404);
    }

    const previousStock = product.stock;
    const newStock = previousStock + delta;

    if (newStock < 0) {
      throw new AppError(
        `Insufficient stock for product '${product.name}'`,
        400,
      );
    }

    product.stock = newStock;
    await product.save({ transaction: t });

    await InventoryTransaction.create(
      {
        productId,
        type,
        quantity: Math.abs(delta),
        previousStock,
        newStock,
        reason: reason || null,
        createdBy: createdBy || null,
      },
      { transaction: t },
    );

    if (ownTransaction) await t.commit();
    return product;
  } catch (err) {
    if (ownTransaction) await t.rollback();
    throw err;
  }
}

async function stockIn({ productId, quantity, reason, createdBy }) {
  if (!quantity || quantity <= 0)
    throw new AppError("quantity must be greater than 0", 400);
  return applyStockChange({
    productId,
    delta: quantity,
    type: "stock_in",
    reason,
    createdBy,
  });
}

async function adjustStock({ productId, newStock, reason, createdBy }) {
  const product = await Product.findByPk(productId);
  if (!product) throw new AppError("Product not found", 404);
  if (newStock < 0) throw new AppError("Stock cannot be negative", 400);

  const delta = newStock - product.stock;
  return applyStockChange({
    productId,
    delta,
    type: "adjustment",
    reason,
    createdBy,
  });
}

module.exports = { applyStockChange, stockIn, adjustStock };
