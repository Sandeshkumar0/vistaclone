const express = require('express');
const uploadController = require('../controllers/uploadController');
const { requireAuth } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/mine', requireAuth, uploadController.getMyUploads);
router.post('/', requireAuth, uploadController.createUpload);

module.exports = router;
