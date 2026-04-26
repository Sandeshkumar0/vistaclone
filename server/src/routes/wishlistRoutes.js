const express = require('express');
const wishlistController = require('../controllers/wishlistController');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

// All wishlist routes require authentication
router.use(requireAuth);

router.get('/', wishlistController.getWishlist);
router.post('/', wishlistController.addToWishlist);
router.delete('/:productId', wishlistController.removeFromWishlist);
router.get('/:productId/check', wishlistController.checkIfWishlisted);

module.exports = router;
