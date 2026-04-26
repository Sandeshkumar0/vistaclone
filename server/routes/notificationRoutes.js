const express = require('express');
const router = express.Router();
router.post('/send', (req, res) => res.json({ success: true, message: 'Sent' }));
module.exports = router;