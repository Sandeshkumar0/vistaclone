const fs = require('fs');
const path = require('path');

const dirs = ['models', 'routes', 'controllers', 'middleware', 'utils'].map(d => path.join('server', d));
dirs.forEach(d => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); });

const files = {
  'server/models/Product.js': `const mongoose = require('mongoose');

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

module.exports = mongoose.model('Product', productSchema);`,

  'server/models/Category.js': `const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  slug: String,
  image: String,
  description: String,
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);`,

  'server/models/Template.js': `const mongoose = require('mongoose');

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

module.exports = mongoose.model('Template', templateSchema);`,

  'server/models/Notification.js': `const mongoose = require('mongoose');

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

module.exports = mongoose.model('Notification', notificationSchema);`,

  'server/models/Subscription.js': `const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  email: String,
  categories: [{ type: mongoose.Schema.Types.ObjectId }],
  notifyOn: [String],
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);`,

  'server/routes/sellerRoutes.js': `const express = require('express');
const router = express.Router();
// Protected by verifyToken + requireRole('SELLER')
// TODO: Implement actual controllers
router.get('/dashboard', (req, res) => res.json({ success: true, data: {} }));
router.get('/products', (req, res) => res.json({ success: true, data: [] }));
router.post('/products', (req, res) => res.json({ success: true, message: 'Product created' }));
module.exports = router;`,

  'server/routes/categoryRoutes.js': `const express = require('express');
const router = express.Router();
router.get('/', (req, res) => res.json({ success: true, data: [] }));
module.exports = router;`,

  'server/routes/templateRoutes.js': `const express = require('express');
const router = express.Router();
router.get('/', (req, res) => res.json({ success: true, data: [] }));
module.exports = router;`,

  'server/routes/notificationRoutes.js': `const express = require('express');
const router = express.Router();
router.post('/send', (req, res) => res.json({ success: true, message: 'Sent' }));
module.exports = router;`,

  'server/controllers/notificationController.js': `// Handles real-time notifications
exports.sendNotification = async (req, res) => {
  // 1. Save notification
  // 2. Find subscribed users
  // 3. Send emails
  // 4. Emit Socket.IO event
  res.json({ success: true, message: 'Notification sent' });
};`,

  'server/controllers/sellerController.js': `exports.getDashboard = async (req, res) => { res.json({ success: true }); };`,
  'server/controllers/categoryController.js': `exports.getCategories = async (req, res) => { res.json({ success: true }); };`,
  'server/controllers/templateController.js': `exports.getTemplates = async (req, res) => { res.json({ success: true }); };`,

  'server/middleware/uploadMiddleware.js': `const multer = require('multer');
// Memory storage for cloudinary upload
const storage = multer.memoryStorage();
exports.upload = multer({ storage });
// TODO: Implement cloudinary integration`,

  'server/utils/socketEvents.js': `module.exports = function(io) {
  io.on('connection', (socket) => {
    console.log('Client connected for notifications');
  });
};`,

  'server/utils/sendEmail.js': `module.exports = async function sendEmail(options) {
  console.log('Sending email:', options);
  return true;
};`,

  'client/src/services/sellerService.js': `import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
export const getSellerDashboard = () => api.get('/seller/dashboard');
export const getSellerProducts = () => api.get('/seller/products');
export const createProduct = (data) => api.post('/seller/products', data);
export const updateProduct = (id, data) => api.put(\`/seller/products/\${id}\`, data);
export const deleteProduct = (id) => api.delete(\`/seller/products/\${id}\`);
export const toggleProductStatus = (id, status) => api.patch(\`/seller/products/\${id}/status\`, { status });
export const uploadImage = (file, folder) => {
  const fd = new FormData(); fd.append('image', file); fd.append('folder', folder);
  return api.post('/upload', fd);
};`,

  'client/src/services/categoryService.js': `import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
export const getCategories = () => api.get('/categories');
export const createCategory = (data) => api.post('/categories', data);
export const updateCategory = (id, data) => api.put(\`/categories/\${id}\`, data);
export const deleteCategory = (id) => api.delete(\`/categories/\${id}\`);`,

  'client/src/services/templateService.js': `import axios from 'axios';
const api = axios.create({ baseURL: '/api' });
export const getTemplatesByProduct = (productId) => api.get(\`/templates/\${productId}\`);
export const createTemplate = (data) => api.post('/seller/templates', data);
export const deleteTemplate = (id) => api.delete(\`/seller/templates/\${id}\`);`
};

Object.keys(files).forEach(f => {
  const dir = path.dirname(f);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(f, files[f]);
});
console.log('Successfully generated all backend schemas, stub routes/controllers, and frontend services.');
