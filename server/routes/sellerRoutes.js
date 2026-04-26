const express = require('express');
const router = express.Router();
// Protected by verifyToken + requireRole('SELLER')
// TODO: Implement actual controllers
router.get('/dashboard', (req, res) => res.json({ success: true, data: {} }));
router.get('/products', (req, res) => res.json({ success: true, data: [] }));
router.post('/products', (req, res) => res.json({ success: true, message: 'Product created' }));
module.exports = router;