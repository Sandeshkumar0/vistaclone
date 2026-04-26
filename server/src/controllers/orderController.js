const { asyncHandler } = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');
const orderService = require('../services/orderService');
const { validateCheckoutPayload } = require('../validations/orderValidation');

const checkout = asyncHandler(async (req, res) => {
  const validationError = validateCheckoutPayload(req.body);
  if (validationError) {
    throw httpError(validationError, 400);
  }

  const orders = await orderService.createOrdersFromCart(req.user.id, req.body);
  res.status(201).json({ orders, message: 'Order placed successfully.' });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.listCustomerOrders(req.user.id);
  res.json({ orders });
});

const getSellerOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.listSellerOrders(req.user.id, req.user.role);
  res.json({ orders });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body || {};
  if (!status) {
    throw httpError('Order status is required.', 400);
  }

  const order = await orderService.updateOrderStatus(req.params.id, req.user.id, req.user.role, status);
  res.json({ order });
});

module.exports = {
  checkout,
  getMyOrders,
  getSellerOrders,
  updateOrderStatus,
};
