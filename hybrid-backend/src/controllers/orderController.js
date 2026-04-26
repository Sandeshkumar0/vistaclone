const { asyncHandler } = require('../utils/asyncHandler');
const orderService = require('../services/orderService');

const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.body, req.user.id);
  res.status(201).json({ order });
});

const getOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getSellerOrders(req.user);
  res.json({ orders });
});

module.exports = {
  createOrder,
  getOrders,
};
