const { prisma } = require('../config/db');
const { httpError } = require('../utils/httpError');

const getWishlistByUser = async (userId) => {
  const wishlists = await prisma.wishlist.findMany({
    where: { userId },
    include: {
      product: {
        include: {
          category: {
            select: { id: true, name: true, slug: true },
          },
          shape: {
            select: { id: true, name: true, slug: true },
          },
          pricingTiers: {
            orderBy: { quantity: 'asc' },
            take: 1,
          },
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return wishlists;
};

const addToWishlist = async (userId, productId) => {
  // Check if product exists
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw httpError('Product not found.', 404);
  }

  // Check if already wishlisted
  const existing = await prisma.wishlist.findUnique({
    where: {
      userId_productId: { userId, productId },
    },
  });

  if (existing) {
    throw httpError('Product already in wishlist.', 400);
  }

  const wishlist = await prisma.wishlist.create({
    data: {
      userId,
      productId,
    },
    include: { product: true },
  });

  return wishlist;
};

const removeFromWishlist = async (userId, productId) => {
  const wishlist = await prisma.wishlist.findUnique({
    where: {
      userId_productId: { userId, productId },
    },
  });

  if (!wishlist) {
    throw httpError('Item not in wishlist.', 404);
  }

  await prisma.wishlist.delete({
    where: {
      userId_productId: { userId, productId },
    },
  });
};

const isWishlisted = async (userId, productId) => {
  const wishlist = await prisma.wishlist.findUnique({
    where: {
      userId_productId: { userId, productId },
    },
  });

  return !!wishlist;
};

module.exports = {
  getWishlistByUser,
  addToWishlist,
  removeFromWishlist,
  isWishlisted,
};
