const { Cart, CartItem, Product } = require("../models");
const AppError = require("../utils/AppError");

async function getOrCreateActiveCart(customerId, tableId) {
  let cart = await Cart.findOne({ where: { customerId, status: "active" } });
  if (!cart) {
    cart = await Cart.create({
      customerId,
      tableId: tableId || null,
      status: "active",
    });
  } else if (tableId && cart.tableId !== Number(tableId)) {
    cart.tableId = tableId;
    await cart.save();
  }
  return cart;
}

async function getCartWithItems(customerId) {
  const cart = await Cart.findOne({
    where: { customerId, status: "active" },
    include: [
      {
        model: CartItem,
        as: "items",
        include: [{ model: Product, as: "product" }],
      },
    ],
  });

  if (!cart) {
    return { id: null, items: [], total: 0 };
  }

  const total = cart.items.reduce(
    (sum, item) => sum + Number(item.subtotal),
    0,
  );
  return { ...cart.toJSON(), total };
}

async function addItem({ customerId, tableId, productId, quantity = 1 }) {
  const product = await Product.findByPk(productId);
  if (!product) throw new AppError("Product not found", 404);
  if (product.status !== "active")
    throw new AppError("This product is currently unavailable", 400);
  if (product.stock < quantity)
    throw new AppError("Insufficient stock for this product", 400);

  const cart = await getOrCreateActiveCart(customerId, tableId);

  let item = await CartItem.findOne({ where: { cartId: cart.id, productId } });

  if (item) {
    const newQuantity = item.quantity + Number(quantity);
    if (product.stock < newQuantity)
      throw new AppError("Insufficient stock for this product", 400);
    item.quantity = newQuantity;
    item.price = product.price;
    item.subtotal = (item.quantity * Number(product.price)).toFixed(2);
    await item.save();
  } else {
    item = await CartItem.create({
      cartId: cart.id,
      productId,
      quantity,
      price: product.price,
      subtotal: (quantity * Number(product.price)).toFixed(2),
    });
  }

  return getCartWithItems(customerId);
}

async function changeQuantity({ customerId, itemId, direction }) {
  const item = await CartItem.findByPk(itemId, { include: [{ model: Cart }] });
  if (!item) throw new AppError("Cart item not found", 404);

  const cart = await Cart.findByPk(item.cartId);
  if (!cart || cart.customerId !== customerId)
    throw new AppError("Cart item not found", 404);

  const product = await Product.findByPk(item.productId);

  let newQuantity = item.quantity + (direction === "increase" ? 1 : -1);

  if (newQuantity < 1) {
    throw new AppError(
      "Quantity cannot go below 1. Remove the item instead.",
      400,
    );
  }
  if (direction === "increase" && product.stock < newQuantity) {
    throw new AppError("Insufficient stock for this product", 400);
  }

  item.quantity = newQuantity;
  item.subtotal = (newQuantity * Number(item.price)).toFixed(2);
  await item.save();

  return getCartWithItems(customerId);
}

async function removeItem({ customerId, itemId }) {
  const item = await CartItem.findByPk(itemId);
  if (!item) throw new AppError("Cart item not found", 404);

  const cart = await Cart.findByPk(item.cartId);
  if (!cart || cart.customerId !== customerId)
    throw new AppError("Cart item not found", 404);

  await item.destroy();
  return getCartWithItems(customerId);
}

async function clearCart(customerId) {
  const cart = await Cart.findOne({ where: { customerId, status: "active" } });
  if (cart) {
    await CartItem.destroy({ where: { cartId: cart.id } });
  }
  return { id: cart ? cart.id : null, items: [], total: 0 };
}

module.exports = {
  getOrCreateActiveCart,
  getCartWithItems,
  addItem,
  changeQuantity,
  removeItem,
  clearCart,
};
