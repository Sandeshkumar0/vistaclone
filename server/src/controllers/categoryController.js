const { asyncHandler } = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');
const categoryService = require('../services/categoryService');
const { validateCategoryPayload } = require('../validations/categoryValidation');

const getCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.listCategories();
  res.json({ categories });
});

const createCategory = asyncHandler(async (req, res) => {
  const validationError = validateCategoryPayload(req.body);
  if (validationError) {
    throw httpError(validationError, 400);
  }

  const category = await categoryService.createCategory(req.body);
  res.status(201).json({ category });
});

const updateCategory = asyncHandler(async (req, res) => {
  const validationError = validateCategoryPayload(req.body);
  if (validationError) {
    throw httpError(validationError, 400);
  }

  const category = await categoryService.updateCategory(req.params.id, req.body);
  res.json({ category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  res.json({ message: 'Category deleted successfully.' });
});

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
