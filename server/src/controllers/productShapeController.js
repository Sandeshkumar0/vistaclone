const { asyncHandler } = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');
const productShapeService = require('../services/productShapeService');

const getShapesByCategory = asyncHandler(async (req, res) => {
  const { categorySlug } = req.params;
  const shapes = await productShapeService.getShapesByCategory(categorySlug);

  res.json({ shapes: shapes || [] });
});

const getShapeById = asyncHandler(async (req, res) => {
  const shape = await productShapeService.getShapeById(req.params.id);

  if (!shape) {
    throw httpError('Shape not found.', 404);
  }

  res.json({ shape });
});

const createShape = asyncHandler(async (req, res) => {
  const { categoryId, name, slug, description, thumbnail } = req.body;

  if (!categoryId || !name || !slug) {
    throw httpError('categoryId, name, and slug are required.', 400);
  }

  const shape = await productShapeService.createShape(
    {
      categoryId,
      name,
      slug,
      description,
      thumbnail,
    },
    req.user?.id,
  );

  res.status(201).json({ shape });
});

const updateShape = asyncHandler(async (req, res) => {
  const shape = await productShapeService.updateShape(req.params.id, req.body, req.user?.id);
  res.json({ shape });
});

const deleteShape = asyncHandler(async (req, res) => {
  await productShapeService.deleteShape(req.params.id, req.user?.id);
  res.json({ message: 'Shape deleted successfully.' });
});

module.exports = {
  getShapesByCategory,
  getShapeById,
  createShape,
  updateShape,
  deleteShape,
};
