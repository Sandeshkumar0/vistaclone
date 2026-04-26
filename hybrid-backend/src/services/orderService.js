const path = require('path');
const { randomUUID } = require('node:crypto');
const { readData, writeData } = require('../utils/fileHandler');
const { httpError } = require('../utils/httpError');
const { canUseMongo } = require('../config/db');
const productService = require('./productService');

const ORDERS_FILE = path.join(__dirname, '..', '..', 'data', 'orders.json');

function getOrderModel() {
  // eslint-disable-next-line global-require
  const Order = require('../models/Order');
  return Order;
}

async function createOrder(payload, customerId) {
  const productId = String(payload.productId || '').trim();
  const designUrl = String(payload.designUrl || '').trim();
  const status = String(payload.status || 'pending').toLowerCase();

  if (!productId || !customerId) {
    throw httpError('productId and customerId are required.', 400);
  }

  const product = await productService.getProductById(productId);
  if (!product) {
    throw httpError('Product not found.', 404);
  }

  const sellerId = String(payload.sellerId || product.sellerId || '').trim();
  if (!sellerId) {
    throw httpError('sellerId could not be resolved for this product.', 400);
  }

  if (!['pending', 'processing', 'shipped'].includes(status)) {
    throw httpError('Invalid order status.', 400);
  }

  if (canUseMongo()) {
    const Order = getOrderModel();
    const order = await Order.create({
      id: payload.id || randomUUID(),
      productId,
      sellerId,
      customerId,
      designUrl,
      status,
    });

    return order.toObject();
  }

  const orders = readData(ORDERS_FILE);
  const order = {
    id: randomUUID(),
    productId,
    sellerId,
    customerId,
    designUrl,
    status,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  orders.push(order);
  writeData(ORDERS_FILE, orders);
  return order;
}

async function getSellerOrders(user) {
  const isAdmin = user?.role === 'admin';
  const sellerId = user?.id;

  if (canUseMongo()) {
    const Order = getOrderModel();
    const filter = isAdmin ? {} : { sellerId };
    return Order.find(filter).sort({ createdAt: -1 }).lean();
  }

  const orders = readData(ORDERS_FILE);
  return orders
    .filter((order) => (isAdmin ? true : order.sellerId === sellerId))
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));
}

module.exports = {
  createOrder,
  getSellerOrders,
};
