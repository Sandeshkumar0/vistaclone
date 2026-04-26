const express = require('express');
const productController = require('../controllers/productController');
const { requireAuth, requireRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', productController.getProducts);
router.post('/', requireAuth, requireRoles(['admin', 'seller']), productController.createProduct);

module.exports = router;
