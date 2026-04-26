const { asyncHandler } = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');
const wishlistService = require('../services/wishlistService');
const { requireAuth } = require('../middlewares/authMiddleware');

const getWishlist = asyncHandler(async (req, res) => {
  const wishlists = await wishlistService.getWishlistByUser(req.user.id);
  res.json({ wishlists, count: wishlists.length });
});

const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  if (!productId) {
    throw httpError('productId is required.', 400);
  }

  const wishlist = await wishlistService.addToWishlist(req.user.id, productId);
  res.status(201).json({ wishlist, message: 'Added to wishlist.' });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  if (!productId) {
    throw httpError('productId is required.', 400);
  }

  await wishlistService.removeFromWishlist(req.user.id, productId);
  res.json({ message: 'Removed from wishlist.' });
});

const checkIfWishlisted = asyncHandler(async (req, res) => {
  const { productId } = req.params;

  if (!productId) {
    throw httpError('productId is required.', 400);
  }

  const isWishlisted = await wishlistService.isWishlisted(req.user.id, productId);
  res.json({ isWishlisted });
});

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  checkIfWishlisted,
};
