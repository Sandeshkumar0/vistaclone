const { randomUUID } = require('node:crypto');
const { prisma } = require('../config/db');
const runtime = require('../config/runtime');
const { httpError } = require('../utils/httpError');
const { slugify } = require('../utils/slugify');
const { serializeCategory } = require('../utils/serializers');
const { demoCategories } = require('../data/demoStore');

async function listCategories() {
  if (!runtime.useDb) {
    return demoCategories.map(serializeCategory);
  }

  const categories = await prisma.category.findMany({
    orderBy: {
      name: 'asc',
    },
  });

  return categories.map(serializeCategory);
}

async function createCategory(payload) {
  const slug = slugify(payload.slug || payload.name);

  if (runtime.useDb) {
    const existing = await prisma.category.findUnique({
      where: { slug },
    });

    if (existing) {
      throw httpError('Category slug already exists.', 409);
    }

    const category = await prisma.category.create({
      data: {
        name: payload.name.trim(),
        slug,
        description: payload.description || null,
      },
    });

    return serializeCategory(category);
  }

  const category = {
    id: randomUUID(),
    name: payload.name.trim(),
    slug,
    description: payload.description || null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  demoCategories.push(category);
  return serializeCategory(category);
}

async function updateCategory(id, payload) {
  const slug = slugify(payload.slug || payload.name);

  if (runtime.useDb) {
    const category = await prisma.category.update({
      where: { id },
      data: {
        name: payload.name.trim(),
        slug,
        description: payload.description || null,
      },
    });

    return serializeCategory(category);
  }

  const category = demoCategories.find((item) => item.id === id);
  if (!category) {
    throw httpError('Category not found.', 404);
  }

  category.name = payload.name.trim();
  category.slug = slug;
  category.description = payload.description || null;
  category.updatedAt = new Date();

  return serializeCategory(category);
}

async function deleteCategory(id) {
  if (runtime.useDb) {
    await prisma.category.delete({
      where: { id },
    });
    return true;
  }

  const index = demoCategories.findIndex((item) => item.id === id);
  if (index === -1) {
    throw httpError('Category not found.', 404);
  }

  demoCategories.splice(index, 1);
  return true;
}

module.exports = {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
