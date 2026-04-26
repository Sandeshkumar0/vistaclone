const { asyncHandler } = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');
const cartService = require('../services/cartService');
const { validateCartItemPayload } = require('../validations/cartValidation');

const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user.id);
  res.json({ cart });
});

const addCartItem = asyncHandler(async (req, res) => {
  const validationError = validateCartItemPayload(req.body);
  if (validationError) {
    throw httpError(validationError, 400);
  }

  const data = await cartService.addCartItem(req.user.id, req.body);
  res.status(201).json({
    cart: data.cart || data,
    item: data.item || null,
  });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const data = await cartService.updateCartItem(req.user.id, req.params.itemId, req.body);
  res.json({ cart: data.cart || data });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeCartItem(req.user.id, req.params.itemId);
  res.json({ cart });
});

const clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user.id);
  res.json({ cart });
});

module.exports = {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
};
