const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  type: String,
  title: String,
  message: String,
  productId: mongoose.Schema.Types.ObjectId,
  categoryId: mongoose.Schema.Types.ObjectId,
  targetAudience: { type: String, default: 'all' },
  sentAt: Date,
  readBy: [{ type: mongoose.Schema.Types.ObjectId }]
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);