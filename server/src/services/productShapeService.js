const { prisma } = require('../config/db');
const { httpError } = require('../utils/httpError');
const { serializeProduct } = require('../utils/serializers');

function serializeShape(shape) {
  if (!shape) return null;

  return {
    id: shape.id,
    categoryId: shape.categoryId,
    name: shape.name,
    slug: shape.slug,
    description: shape.description || null,
    thumbnail: shape.thumbnail || null,
    sortOrder: shape.sortOrder,
    createdById: shape.createdById || null,
    createdAt: shape.createdAt,
    updatedAt: shape.updatedAt,
    category: shape.category
      ? {
          id: shape.category.id,
          name: shape.category.name,
          slug: shape.category.slug,
        }
      : null,
    products: (shape.products || []).map((product) => serializeProduct(product)),
  };
}

const getShapesByCategory = async (categorySlug) => {
  const shapes = await prisma.productShape.findMany({
    where: {
      category: {
        slug: categorySlug,
      },
    },
    include: {
      products: {
        include: {
          seller: {
            select: {
              id: true,
              name: true,
            },
          },
          images: {
            orderBy: {
              sortOrder: 'asc',
            },
          },
          variants: {
            orderBy: {
              sortOrder: 'asc',
            },
          },
          pricingTiers: {
            orderBy: {
              quantity: 'asc',
            },
          },
        },
      },
    },
    orderBy: {
      sortOrder: 'asc',
    },
  });

  return shapes.map(serializeShape);
};

const getShapeById = async (shapeId) => {
  const shape = await prisma.productShape.findUnique({
    where: { id: shapeId },
    include: {
      category: true,
      products: {
        include: {
          seller: {
            select: { id: true, name: true },
          },
          images: {
            orderBy: { sortOrder: 'asc' },
          },
          variants: {
            orderBy: { sortOrder: 'asc' },
          },
          pricingTiers: {
            orderBy: { quantity: 'asc' },
          },
        },
      },
    },
  });

  return serializeShape(shape);
};

const createShape = async (data, userId) => {
  // Check if slug already exists in this category
  const existing = await prisma.productShape.findFirst({
    where: {
      categoryId: data.categoryId,
      slug: data.slug,
    },
  });

  if (existing) {
    throw httpError('Shape slug already exists in this category.', 400);
  }

  const shape = await prisma.productShape.create({
    data: {
      ...data,
      createdById: userId,
    },
    include: { category: true },
  });

  return shape;
};

const updateShape = async (shapeId, data, userId) => {
  const shape = await prisma.productShape.findUnique({
    where: { id: shapeId },
  });

  if (!shape) {
    throw httpError('Shape not found.', 404);
  }

  // Check auth: only creator or admin can update
  if (shape.createdById !== userId) {
    throw httpError('Not authorized to update this shape.', 403);
  }

  const updated = await prisma.productShape.update({
    where: { id: shapeId },
    data,
    include: { category: true },
  });

  return updated;
};

const deleteShape = async (shapeId, userId) => {
  const shape = await prisma.productShape.findUnique({
    where: { id: shapeId },
  });

  if (!shape) {
    throw httpError('Shape not found.', 404);
  }

  if (shape.createdById !== userId) {
    throw httpError('Not authorized to delete this shape.', 403);
  }

  await prisma.productShape.delete({
    where: { id: shapeId },
  });
};

module.exports = {
  getShapesByCategory,
  getShapeById,
  createShape,
  updateShape,
  deleteShape,
};
