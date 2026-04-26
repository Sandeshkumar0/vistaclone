const { randomUUID } = require('node:crypto');
const { prisma, Prisma } = require('../config/db');
const runtime = require('../config/runtime');
const { httpError } = require('../utils/httpError');
const { serializeOrder, serializeProduct, serializeDesign } = require('../utils/serializers');
const { demoOrders, demoUsers, demoProducts, addDemoOrder, demoCartItems, ensureDemoCart } = require('../data/demoStore');
const cartService = require('./cartService');
const productService = require('./productService');
const designService = require('./designService');

function resolveSeller(product) {
  return product?.seller || demoUsers.find((user) => user.id === product?.sellerId) || null;
}

async function buildOrderPayload(userId, cartItem, shipping, paymentProvider = 'RAZORPAY', paymentStatus = 'PENDING') {
  const product = await productService.getProductById(cartItem.productId);
  if (!product) {
    throw httpError('Product not found while creating order.', 404);
  }

  const sellerId = product.sellerId || product.createdById;
  if (!sellerId) {
    throw httpError('This product is not assigned to a seller.', 400);
  }

  const design = cartItem.designId ? await designService.getDesignById(cartItem.designId, userId) : null;
  const previewImage = design?.previewImage || product.thumbnail || product.imageUrl || null;

  return {
    customerId: userId,
    sellerId,
    productId: product.id,
    designId: cartItem.designId || null,
    designJson: design?.canvasJson || null,
    previewImage,
    quantity: Number(cartItem.quantity || 1),
    unitPrice: new Prisma.Decimal(cartItem.unitPrice || product.basePrice || 0),
    totalAmount: new Prisma.Decimal(cartItem.calculatedPrice || cartItem.unitPrice || product.basePrice || 0),
    status: 'PENDING',
    paymentProvider,
    paymentStatus,
    shippingName: shipping.shippingName,
    shippingEmail: shipping.shippingEmail,
    shippingPhone: shipping.shippingPhone,
    shippingAddress: shipping.shippingAddress,
    notes: shipping.notes || null,
  };
}

async function createOrdersFromCart(userId, payload) {
  const cart = await cartService.getCart(userId);
  const shipping = payload || {};

  if (!cart?.items?.length) {
    throw httpError('Your cart is empty.', 400);
  }

  const createdOrders = [];

  if (runtime.useDb) {
    for (const item of cart.items) {
      const orderPayload = await buildOrderPayload(
        userId,
        item,
        shipping,
        shipping.paymentProvider || 'RAZORPAY',
        shipping.paymentStatus || 'PENDING',
      );

      const order = await prisma.order.create({
        data: orderPayload,
        include: {
          product: {
            include: {
              category: true,
              seller: true,
              images: true,
              variants: true,
            },
          },
          seller: true,
          customer: true,
          design: true,
        },
      });

      createdOrders.push(serializeOrder(order));
    }

    await cartService.clearCart(userId);
    return createdOrders;
  }

  for (const item of cart.items) {
    const product = await productService.getProductById(item.productId);
    const sellerId = product.sellerId || product.createdById;
    const design = item.designId ? await designService.getDesignById(item.designId, userId) : null;
    const order = addDemoOrder({
      customerId: userId,
      sellerId,
      productId: product.id,
      designId: item.designId || null,
      designJson: design?.canvasJson || null,
      previewImage: design?.previewImage || product.thumbnail || product.imageUrl || null,
      quantity: Number(item.quantity || 1),
      unitPrice: String(item.unitPrice || product.basePrice || 0),
      totalAmount: String(item.calculatedPrice || item.unitPrice || product.basePrice || 0),
      paymentProvider: shipping.paymentProvider || 'RAZORPAY',
      paymentStatus: shipping.paymentStatus || 'PENDING',
      shippingName: shipping.shippingName,
      shippingEmail: shipping.shippingEmail,
      shippingPhone: shipping.shippingPhone,
      shippingAddress: shipping.shippingAddress,
      notes: shipping.notes || null,
    });

    createdOrders.push(
      serializeOrder({
        ...order,
        product,
        seller: resolveSeller(product),
        customer: demoUsers.find((user) => user.id === userId),
        design,
      }),
    );
  }

  const cartRecord = ensureDemoCart(userId);
  for (let index = demoCartItems.length - 1; index >= 0; index -= 1) {
    if (demoCartItems[index].cartId === cartRecord.id) {
      demoCartItems.splice(index, 1);
    }
  }

  return createdOrders;
}

async function listCustomerOrders(userId) {
  if (runtime.useDb) {
    const orders = await prisma.order.findMany({
      where: { customerId: userId },
      include: {
        product: {
          include: {
            category: true,
            seller: true,
            images: true,
            variants: true,
          },
        },
        seller: true,
        customer: true,
        design: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map(serializeOrder);
  }

  return demoOrders
    .filter((order) => order.customerId === userId)
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .map((order) =>
      serializeOrder({
        ...order,
        product: demoProducts.find((product) => product.id === order.productId),
        seller: demoUsers.find((user) => user.id === order.sellerId),
        customer: demoUsers.find((user) => user.id === order.customerId),
      }),
    );
}

async function listSellerOrders(userId, role = 'SELLER') {
  if (runtime.useDb) {
    const orders = await prisma.order.findMany({
      where: role === 'ADMIN' ? {} : { sellerId: userId },
      include: {
        product: {
          include: {
            category: true,
            seller: true,
            images: true,
            variants: true,
          },
        },
        seller: true,
        customer: true,
        design: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map(serializeOrder);
  }

  return demoOrders
    .filter((order) => (role === 'ADMIN' ? true : order.sellerId === userId))
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .map((order) =>
      serializeOrder({
        ...order,
        product: demoProducts.find((product) => product.id === order.productId),
        seller: demoUsers.find((user) => user.id === order.sellerId),
        customer: demoUsers.find((user) => user.id === order.customerId),
      }),
    );
}

async function updateOrderStatus(orderId, userId, role, status) {
  if (runtime.useDb) {
    const order = await prisma.order.findFirst({
      where: role === 'ADMIN' ? { id: orderId } : { id: orderId, sellerId: userId },
    });

    if (!order) {
      throw httpError('Order not found.', 404);
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: {
        product: {
          include: {
            category: true,
            seller: true,
            images: true,
            variants: true,
          },
        },
        seller: true,
        customer: true,
        design: true,
      },
    });

    return serializeOrder(updated);
  }

  const order = demoOrders.find((entry) => entry.id === orderId && (role === 'ADMIN' || entry.sellerId === userId));
  if (!order) {
    throw httpError('Order not found.', 404);
  }

  order.status = status;
  order.updatedAt = new Date();

  const product = demoProducts.find((entry) => entry.id === order.productId);
  return serializeOrder({
    ...order,
    product,
    seller: demoUsers.find((user) => user.id === order.sellerId),
    customer: demoUsers.find((user) => user.id === order.customerId),
  });
}

module.exports = {
  createOrdersFromCart,
  listCustomerOrders,
  listSellerOrders,
  updateOrderStatus,
};
