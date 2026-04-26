const { asyncHandler } = require('../utils/asyncHandler');
const productService = require('../services/productService');

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body, req.user.id);
  res.status(201).json({ product });
});

const getProducts = asyncHandler(async (req, res) => {
  const products = await productService.getAllProducts();
  res.json({ products });
});

module.exports = {
  createProduct,
  getProducts,
};
