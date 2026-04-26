const express = require('express');
const designController = require('../controllers/designController');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/mine', requireAuth, designController.getMyDesigns);
router.get('/:id', requireAuth, designController.getDesignById);
router.post('/', requireAuth, designController.createDesign);
router.patch('/:id', requireAuth, designController.updateDesign);
router.delete('/:id', requireAuth, designController.deleteDesign);

module.exports = router;
