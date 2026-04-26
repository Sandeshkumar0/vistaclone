const express = require('express');
const cartController = require('../controllers/cartController');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', requireAuth, cartController.getCart);
router.post('/items', requireAuth, cartController.addCartItem);
router.patch('/items/:itemId', requireAuth, cartController.updateCartItem);
router.delete('/items/:itemId', requireAuth, cartController.removeCartItem);
router.delete('/clear', requireAuth, cartController.clearCart);

module.exports = router;
