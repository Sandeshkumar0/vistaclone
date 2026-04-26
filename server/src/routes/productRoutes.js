const express = require('express');
const productController = require('../controllers/productController');
const { requireAuth, requireRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', productController.getProducts);
router.get('/slug/:slug', productController.getProductBySlug);
router.get('/:id', productController.getProductById);
router.post('/', requireAuth, requireRoles(['ADMIN', 'SELLER']), productController.createProduct);
router.patch('/:id', requireAuth, requireRoles(['ADMIN', 'SELLER']), productController.updateProduct);
router.delete('/:id', requireAuth, requireRoles(['ADMIN', 'SELLER']), productController.deleteProduct);

module.exports = router;
