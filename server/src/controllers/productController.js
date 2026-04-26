const { asyncHandler } = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');
const productService = require('../services/productService');
const { validateProductPayload } = require('../validations/productValidation');

const getProducts = asyncHandler(async (req, res) => {
  const products = await productService.listProducts({
    categorySlug: req.query.category || req.query.categorySlug,
    sellerId: req.query.sellerId,
    status: req.query.status,
  });

  res.json({ products });
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);

  if (!product) {
    throw httpError('Product not found.', 404);
  }

  res.json({ product });
});

const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await productService.getProductBySlug(req.params.slug);

  if (!product) {
    throw httpError('Product not found.', 404);
  }

  res.json({ product });
});

const createProduct = asyncHandler(async (req, res) => {
  const validationError = validateProductPayload(req.body);
  if (validationError) {
    throw httpError(validationError, 400);
  }

  const product = await productService.createProduct(req.body, req.user?.id);
  res.status(201).json({ product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const validationError = validateProductPayload(req.body);
  if (validationError) {
    throw httpError(validationError, 400);
  }

  const product = await productService.updateProduct(req.params.id, req.body, req.user?.id, req.user?.role);
  res.json({ product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id, req.user?.id, req.user?.role);
  res.json({ message: 'Product deleted successfully.' });
});

module.exports = {
  getProducts,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
