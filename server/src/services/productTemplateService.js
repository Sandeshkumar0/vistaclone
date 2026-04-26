const { prisma } = require('../config/db');
const { httpError } = require('../utils/httpError');

const getTemplatesByProduct = async (productId, filters = {}) => {
  const where = { productId };

  if (filters.shapeId) {
    where.shapeId = filters.shapeId;
  }

  if (filters.finishId) {
    where.finishId = filters.finishId;
  }

  const templates = await prisma.productTemplate.findMany({
    where,
    include: {
      product: {
        select: { id: true, title: true },
      },
      shape: {
        select: { id: true, name: true },
      },
      finish: {
        select: { id: true, name: true },
      },
    },
    orderBy: {
      sortOrder: 'asc',
    },
  });

  return templates;
};

const getTemplateById = async (templateId) => {
  const template = await prisma.productTemplate.findUnique({
    where: { id: templateId },
    include: {
      product: true,
      shape: true,
      finish: true,
    },
  });

  return template;
};

const createTemplate = async (data, userId) => {
  // Verify product and shape exist
  const product = await prisma.product.findUnique({ where: { id: data.productId } });
  const shape = await prisma.productShape.findUnique({ where: { id: data.shapeId } });

  if (!product || !shape) {
    throw httpError('Invalid productId or shapeId.', 400);
  }

  const template = await prisma.productTemplate.create({
    data: {
      ...data,
      createdById: userId,
    },
    include: {
      product: true,
      shape: true,
      finish: true,
    },
  });

  return template;
};

const updateTemplate = async (templateId, data, userId) => {
  const template = await prisma.productTemplate.findUnique({
    where: { id: templateId },
  });

  if (!template) {
    throw httpError('Template not found.', 404);
  }

  // Auth check: only creator can update
  if (template.createdById !== userId) {
    throw httpError('Not authorized to update this template.', 403);
  }

  const updated = await prisma.productTemplate.update({
    where: { id: templateId },
    data,
    include: {
      product: true,
      shape: true,
      finish: true,
    },
  });

  return updated;
};

const deleteTemplate = async (templateId, userId) => {
  const template = await prisma.productTemplate.findUnique({
    where: { id: templateId },
  });

  if (!template) {
    throw httpError('Template not found.', 404);
  }

  if (template.createdById !== userId) {
    throw httpError('Not authorized to delete this template.', 403);
  }

  await prisma.productTemplate.delete({
    where: { id: templateId },
  });
};

module.exports = {
  getTemplatesByProduct,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate,
};
