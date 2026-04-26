const express = require('express');
const categoryController = require('../controllers/categoryController');
const { requireAuth, requireRoles } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', categoryController.getCategories);
router.post('/', requireAuth, requireRoles(['ADMIN', 'SELLER']), categoryController.createCategory);
router.patch('/:id', requireAuth, requireRoles(['ADMIN']), categoryController.updateCategory);
router.delete('/:id', requireAuth, requireRoles(['ADMIN']), categoryController.deleteCategory);

module.exports = router;
