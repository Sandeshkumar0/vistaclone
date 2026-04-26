const express = require('express');
const orderController = require('../controllers/orderController');
const { requireAuth, requireRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/checkout', requireAuth, orderController.checkout);
router.get('/mine', requireAuth, orderController.getMyOrders);
router.get('/seller', requireAuth, requireRoles(['SELLER', 'ADMIN']), orderController.getSellerOrders);
router.patch('/:id/status', requireAuth, requireRoles(['SELLER', 'ADMIN']), orderController.updateOrderStatus);

module.exports = router;
