const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  email: String,
  categories: [{ type: mongoose.Schema.Types.ObjectId }],
  notifyOn: [String],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);