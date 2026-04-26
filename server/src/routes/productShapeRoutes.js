const express = require('express');
const productShapeController = require('../controllers/productShapeController');
const { requireAuth, requireRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

// Public routes
router.get('/category/:categorySlug', productShapeController.getShapesByCategory);
router.get('/:id', productShapeController.getShapeById);

// Seller/Admin routes
router.post('/', requireAuth, requireRoles(['SELLER', 'ADMIN']), productShapeController.createShape);
router.patch('/:id', requireAuth, requireRoles(['SELLER', 'ADMIN']), productShapeController.updateShape);
router.delete('/:id', requireAuth, requireRoles(['SELLER', 'ADMIN']), productShapeController.deleteShape);

module.exports = router;
