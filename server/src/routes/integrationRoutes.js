const express = require('express');
const integrationController = require('../controllers/integrationController');

const router = express.Router();

router.get('/canva', integrationController.getCanvaConfig);

module.exports = router;
