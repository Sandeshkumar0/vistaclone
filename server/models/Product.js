const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: { type: String, required: true },
  slug: String,
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  description: String,
  tags: [String],
  thumbnail: String,
  gallery: [String],
  pricing: {
    basePrice: Number,
    pricePerUnit: Number,
    bulkTiers: [{ minQty: Number, price: Number }]
  },
  options: {
    sizes: [String], finishes: [String], corners: [String], quantities: [Number]
  },
  delivery: {
    types: [String], cities: [String], charges: { standard: Number, express: Number }
  },
  templates: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Template' }],
  rules: { allowedFormats: [String], maxFileSizeMB: Number, contentRestrictions: String },
  status: { type: String, enum: ['draft', 'active', 'inactive'], default: 'draft' },
  isFeatured: Boolean,
  totalOrders: { type: Number, default: 0 },
  rating: { avg: Number, count: Number }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);