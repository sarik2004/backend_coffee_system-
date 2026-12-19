const catchAsync = require("../utils/catchAsync");
const { success } = require("../utils/response");
const cartService = require("../services/cartService");

exports.getCart = catchAsync(async (req, res) => {
  const cart = await cartService.getCartWithItems(req.customer.id);

  return success(res, {
    message: "Cart fetched successfully",
    data: {
      ...cart,
      guestToken: req.customer.guestToken,
      customerId: req.customer.id,
    },
  });
});

exports.addItem = catchAsync(async (req, res) => {
  const { productId, quantity, tableId } = req.body;

  const cart = await cartService.addItem({
    customerId: req.customer.id,
    tableId,
    productId,
    quantity: quantity || 1,
  });

  return success(res, {
    message: "Item added to cart",
    data: {
      ...cart,
      guestToken: req.customer.guestToken,
      customerId: req.customer.id,
    },
    statusCode: 201,
  });
});

exports.increase = catchAsync(async (req, res) => {
  const cart = await cartService.changeQuantity({
    customerId: req.customer.id,
    itemId: req.params.id,
    direction: "increase",
  });

  return success(res, {
    message: "Quantity increased",
    data: cart,
  });
});

exports.decrease = catchAsync(async (req, res) => {
  const cart = await cartService.changeQuantity({
    customerId: req.customer.id,
    itemId: req.params.id,
    direction: "decrease",
  });

  return success(res, {
    message: "Quantity decreased",
    data: cart,
  });
});

exports.removeItem = catchAsync(async (req, res) => {
  const cart = await cartService.removeItem({
    customerId: req.customer.id,
    itemId: req.params.id,
  });

  return success(res, {
    message: "Item removed from cart",
    data: cart,
  });
});

exports.clear = catchAsync(async (req, res) => {
  const cart = await cartService.clearCart(req.customer.id);

  return success(res, {
    message: "Cart cleared",
    data: cart,
  });
});
