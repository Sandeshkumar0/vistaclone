const express = require('express');
const orderController = require('../controllers/orderController');
const { requireAuth, requireRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', requireAuth, requireRoles(['customer']), orderController.createOrder);
router.get('/', requireAuth, requireRoles(['seller', 'admin']), orderController.getOrders);

module.exports = router;
