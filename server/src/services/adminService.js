const { prisma } = require('../config/db');
const runtime = require('../config/runtime');
const {
  demoUsers,
  demoCategories,
  demoProducts,
  demoDesigns,
  demoCarts,
  demoCartItems,
  demoOrders,
} = require('../data/demoStore');
const { serializeProduct } = require('../utils/serializers');

async function getStats() {
  if (!runtime.useDb) {
    return {
      users: demoUsers.length,
      categories: demoCategories.length,
      products: demoProducts.length,
      designs: demoDesigns.length,
      carts: demoCarts.length,
      cartItems: demoCartItems.length,
      orders: demoOrders.length,
    };
  }

  const [users, categories, products, designs, carts, cartItems, orders] = await Promise.all([
    prisma.user.count(),
    prisma.category.count(),
    prisma.product.count(),
    prisma.design.count(),
    prisma.cart.count(),
    prisma.cartItem.count(),
    prisma.order.count(),
  ]);

  return {
    users,
    categories,
    products,
    designs,
    carts,
    cartItems,
    orders,
  };
}

async function getRecentProducts() {
  if (!runtime.useDb) {
    return demoProducts.slice(0, 5).map((product) => serializeProduct({
      ...product,
      category: demoCategories.find((category) => category.id === product.categoryId),
      images: [],
      variants: [],
    }));
  }

  const products = await prisma.product.findMany({
    orderBy: {
      createdAt: 'desc',
    },
    take: 5,
    include: {
      category: true,
      images: true,
      variants: true,
    },
  });

  return products.map(serializeProduct);
}

async function getAllOrders() {
  if (!runtime.useDb) {
    return demoOrders;
  }

  return prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      customer: true,
      product: true,
    },
  });
}

async function getAllUsers() {
  if (!runtime.useDb) {
    return demoUsers.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    }));
  }

  return prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });
}

module.exports = {
  getStats,
  getRecentProducts,
  getAllOrders,
  getAllUsers,
};
