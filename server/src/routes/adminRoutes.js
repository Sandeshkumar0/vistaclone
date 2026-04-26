const express = require('express');
const adminController = require('../controllers/adminController');
const { requireAuth, requireRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/stats', requireAuth, requireRoles(['ADMIN']), adminController.getDashboardStats);
router.get('/orders', requireAuth, requireRoles(['ADMIN']), adminController.getAllOrders);
router.get('/users', requireAuth, requireRoles(['ADMIN']), adminController.getAllUsers);

module.exports = router;
