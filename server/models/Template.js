const mongoose = require('mongoose');

const templateSchema = new mongoose.Schema({
  sellerId: mongoose.Schema.Types.ObjectId,
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: String,
  previewImage: String,
  canvaDesignId: String,
  editableFields: [{
    fieldKey: String, label: String, type: { type: String }, required: Boolean, maxLength: Number
  }],
  colorVariants: [String],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Template', templateSchema);