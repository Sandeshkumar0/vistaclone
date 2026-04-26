const { randomUUID } = require('node:crypto');
const { prisma } = require('../config/db');
const runtime = require('../config/runtime');
const { httpError } = require('../utils/httpError');
const { serializeDesign } = require('../utils/serializers');
const { demoDesigns } = require('../data/demoStore');
const productService = require('./productService');

async function listDesignsByUser(userId) {
  if (!runtime.useDb) {
    const designs = demoDesigns
      .filter((design) => design.userId === userId)
      .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt));

    return Promise.all(
      designs.map(async (design) =>
        serializeDesign({
          ...design,
          product: await productService.getProductById(design.productId),
        }),
      ),
    );
  }

  const designs = await prisma.design.findMany({
    where: { userId },
    include: {
      product: {
        include: {
          category: true,
          images: true,
          variants: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return designs.map(serializeDesign);
}

async function getDesignById(id, userId) {
  if (!runtime.useDb) {
    const design = demoDesigns.find((item) => item.id === id && item.userId === userId);
    if (!design) {
      return null;
    }

    return serializeDesign({
      ...design,
      product: await productService.getProductById(design.productId),
    });
  }

  const design = await prisma.design.findFirst({
    where: {
      id,
      userId,
    },
    include: {
      product: {
        include: {
          category: true,
          images: true,
          variants: true,
        },
      },
    },
  });

  return serializeDesign(design);
}

async function saveDesign(payload) {
  const record = {
    userId: payload.userId,
    productId: payload.productId,
    name: payload.name,
    canvasJson: payload.canvasJson,
    previewImage: payload.previewImage || null,
    side: payload.side || 'FRONT',
  };

  if (runtime.useDb) {
    const design = await prisma.design.create({
      data: record,
    });

    return serializeDesign(design);
  }

  const design = {
    id: payload.id || randomUUID(),
    ...record,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  demoDesigns.push(design);
  return serializeDesign(design);
}

async function updateDesign(id, userId, payload) {
  if (runtime.useDb) {
    const design = await prisma.design.updateMany({
      where: {
        id,
        userId,
      },
      data: {
        name: payload.name,
        canvasJson: payload.canvasJson,
        previewImage: payload.previewImage || null,
        side: payload.side || 'FRONT',
      },
    });

    if (!design.count) {
      throw httpError('Design not found.', 404);
    }

    return getDesignById(id, userId);
  }

  const design = demoDesigns.find((item) => item.id === id && item.userId === userId);
  if (!design) {
    throw httpError('Design not found.', 404);
  }

  design.name = payload.name;
  design.canvasJson = payload.canvasJson;
  design.previewImage = payload.previewImage || null;
  design.side = payload.side || 'FRONT';
  design.updatedAt = new Date();

  return serializeDesign(design);
}

async function deleteDesign(id, userId) {
  if (runtime.useDb) {
    const deleted = await prisma.design.deleteMany({
      where: {
        id,
        userId,
      },
    });

    if (!deleted.count) {
      throw httpError('Design not found.', 404);
    }

    return true;
  }

  const index = demoDesigns.findIndex((item) => item.id === id && item.userId === userId);
  if (index === -1) {
    throw httpError('Design not found.', 404);
  }

  demoDesigns.splice(index, 1);
  return true;
}

module.exports = {
  listDesignsByUser,
  getDesignById,
  saveDesign,
  updateDesign,
  deleteDesign,
};
