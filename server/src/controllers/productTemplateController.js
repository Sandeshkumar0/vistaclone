const { asyncHandler } = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');
const productTemplateService = require('../services/productTemplateService');

const getTemplatesByProduct = asyncHandler(async (req, res) => {
  const { productId, shapeId, finishId } = req.query;

  if (!productId) {
    throw httpError('productId is required.', 400);
  }

  const templates = await productTemplateService.getTemplatesByProduct(productId, {
    shapeId,
    finishId,
  });

  res.json({ templates, count: templates.length });
});

const getTemplateById = asyncHandler(async (req, res) => {
  const template = await productTemplateService.getTemplateById(req.params.id);

  if (!template) {
    throw httpError('Template not found.', 404);
  }

  res.json({ template });
});

const createTemplate = asyncHandler(async (req, res) => {
  const { productId, shapeId, name, thumbnailUrl } = req.body;

  if (!productId || !shapeId || !name || !thumbnailUrl) {
    throw httpError('productId, shapeId, name, and thumbnailUrl are required.', 400);
  }

  const template = await productTemplateService.createTemplate(req.body, req.user?.id);
  res.status(201).json({ template });
});

const updateTemplate = asyncHandler(async (req, res) => {
  const template = await productTemplateService.updateTemplate(req.params.id, req.body, req.user?.id);
  res.json({ template });
});

const deleteTemplate = asyncHandler(async (req, res) => {
  await productTemplateService.deleteTemplate(req.params.id, req.user?.id);
  res.json({ message: 'Template deleted successfully.' });
});

module.exports = {
  getTemplatesByProduct,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate,
};
