const express = require('express');
const productTemplateController = require('../controllers/productTemplateController');
const { requireAuth, requireRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

// Public routes
router.get('/', productTemplateController.getTemplatesByProduct);
router.get('/:id', productTemplateController.getTemplateById);

// Seller/Admin routes
router.post('/', requireAuth, requireRoles(['SELLER', 'ADMIN']), productTemplateController.createTemplate);
router.patch('/:id', requireAuth, requireRoles(['SELLER', 'ADMIN']), productTemplateController.updateTemplate);
router.delete('/:id', requireAuth, requireRoles(['SELLER', 'ADMIN']), productTemplateController.deleteTemplate);

module.exports = router;
