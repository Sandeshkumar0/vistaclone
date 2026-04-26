const { randomUUID } = require('node:crypto');
const { prisma, Prisma } = require('../config/db');
const runtime = require('../config/runtime');
const { httpError } = require('../utils/httpError');
const { serializeProduct } = require('../utils/serializers');
const { slugify } = require('../utils/slugify');
const {
  demoProducts,
  demoCategories,
  demoUsers,
  demoProductImages,
  demoProductVariants,
  addDemoProduct,
} = require('../data/demoStore');

function createDemoProductPayload(payload, userId) {
  const now = new Date();
  const product = {
    id: randomUUID(),
    title: payload.title.trim(),
    slug: payload.slug.trim(),
    description: payload.description.trim(),
    aiDescription: payload.aiDescription?.trim() || null,
    highlights: Array.isArray(payload.highlights) ? payload.highlights : [],
    specs: Array.isArray(payload.specs) ? payload.specs : [],
    basePrice: String(payload.basePrice),
    categoryId: payload.categoryId,
    sellerId: payload.sellerId || userId || null,
    thumbnail: payload.thumbnail || null,
    customizable: payload.customizable ?? true,
    status: payload.status || 'ACTIVE',
    createdById: userId || null,
    createdAt: now,
    updatedAt: now,
  };

  addDemoProduct(product);

  const images = Array.isArray(payload.images)
    ? payload.images.map((image, index) => ({
        id: randomUUID(),
        productId: product.id,
        url: image.url,
        alt: image.alt || null,
        sortOrder: index,
      }))
    : [];

  const variants = Array.isArray(payload.variants)
    ? payload.variants.map((variant, index) => ({
        id: randomUUID(),
        productId: product.id,
        label: variant.label,
        sku: variant.sku || null,
        priceDelta: String(variant.priceDelta ?? 0),
        sortOrder: index,
        isDefault: Boolean(variant.isDefault),
      }))
    : [];

  demoProductImages.push(...images);
  demoProductVariants.push(...variants);

  return serializeProduct({
    ...product,
    category: demoCategories.find((category) => category.id === product.categoryId),
    seller: demoUsers.find((user) => user.id === product.sellerId),
    images,
    variants,
  });
}

function hydrateDemoProduct(product) {
  if (!product) return null;

  return serializeProduct({
    ...product,
    category: demoCategories.find((category) => category.id === product.categoryId),
    seller: demoUsers.find((user) => user.id === product.sellerId),
    images: demoProductImages
      .filter((image) => image.productId === product.id)
      .sort((left, right) => left.sortOrder - right.sortOrder),
    variants: demoProductVariants
      .filter((variant) => variant.productId === product.id)
      .sort((left, right) => left.sortOrder - right.sortOrder),
  });
}

async function listProducts({ categorySlug, sellerId, status = 'ACTIVE' } = {}) {
  const normalizedStatus =
    status && ['ALL', 'ANY'].includes(String(status).toUpperCase()) ? null : status;

  if (!runtime.useDb) {
    const demo = demoProducts
      .filter((product) => !normalizedStatus || product.status === normalizedStatus)
      .filter((product) => {
        if (!categorySlug) return true;
        const category = demoCategories.find((item) => item.id === product.categoryId);
        return category?.slug === categorySlug;
      })
      .filter((product) => {
        if (!sellerId) return true;
        return product.sellerId === sellerId;
      })
      .map(hydrateDemoProduct);

    return demo;
  }

  const products = await prisma.product.findMany({
    where: {
      ...(normalizedStatus ? { status: normalizedStatus } : {}),
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      ...(sellerId ? { sellerId } : {}),
    },
    include: {
      category: true,
      shape: true,
      seller: true,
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
    orderBy: {
      createdAt: 'desc',
    },
  });

  return products.map(serializeProduct);
}

async function getProductById(id) {
  if (!runtime.useDb) {
    return hydrateDemoProduct(demoProducts.find((product) => product.id === id)) || null;
  }

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      shape: true,
      seller: true,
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
  });

  return serializeProduct(product);
}

async function getProductBySlug(slug) {
  if (!runtime.useDb) {
    return hydrateDemoProduct(demoProducts.find((product) => product.slug === slug)) || null;
  }

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      category: true,
      seller: true,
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
    },
  });

  return serializeProduct(product);
}

async function createProduct(payload, userId) {
  const normalizedSlug = slugify(payload.slug || payload.title);

  if (runtime.useDb) {
    const existing = await prisma.product.findUnique({
      where: { slug: normalizedSlug },
    });

    if (existing) {
      throw httpError('A product with this slug already exists.', 409);
    }

    const created = await prisma.product.create({
      data: {
        title: payload.title.trim(),
        slug: normalizedSlug,
        description: payload.description.trim(),
        aiDescription: payload.aiDescription?.trim() || null,
        highlights: Array.isArray(payload.highlights) ? payload.highlights : [],
        specs: Array.isArray(payload.specs) ? payload.specs : [],
        basePrice: new Prisma.Decimal(payload.basePrice),
        categoryId: payload.categoryId,
        sellerId: payload.sellerId || userId || null,
        thumbnail: payload.thumbnail || null,
        customizable: payload.customizable ?? true,
        status: payload.status || 'ACTIVE',
        createdById: userId || null,
        images: payload.images?.length
          ? {
              create: payload.images.map((image, index) => ({
                url: image.url,
                alt: image.alt || null,
                sortOrder: index,
              })),
            }
          : undefined,
        variants: payload.variants?.length
          ? {
              create: payload.variants.map((variant, index) => ({
                label: variant.label,
                sku: variant.sku || null,
                priceDelta: new Prisma.Decimal(variant.priceDelta || 0),
                sortOrder: index,
                isDefault: Boolean(variant.isDefault),
              })),
            }
          : undefined,
      },
      include: {
        category: true,
        shape: true,
        seller: true,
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
    });

    return serializeProduct(created);
  }

  return createDemoProductPayload(
    {
      ...payload,
      slug: normalizedSlug,
      sellerId: payload.sellerId || userId || null,
    },
    userId,
  );
}

async function updateProduct(id, payload, userId, role = 'CUSTOMER') {
  const normalizedSlug = slugify(payload.slug || payload.title);

  if (runtime.useDb) {
    const existing = await prisma.product.findUnique({
      where: { id },
    });

    if (!existing) {
      throw httpError('Product not found.', 404);
    }

    if (role !== 'ADMIN' && userId && existing.sellerId !== userId) {
      throw httpError('You can only update products you own.', 403);
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        title: payload.title.trim(),
        slug: normalizedSlug,
        description: payload.description.trim(),
        basePrice: new Prisma.Decimal(payload.basePrice),
        categoryId: payload.categoryId,
        sellerId: payload.sellerId || existing.sellerId || null,
        thumbnail: payload.thumbnail || null,
        customizable: payload.customizable ?? true,
        status: payload.status || 'ACTIVE',
        images: payload.images
          ? {
              deleteMany: {},
              create: payload.images.map((image, index) => ({
                url: image.url,
                alt: image.alt || null,
                sortOrder: index,
              })),
            }
          : undefined,
        variants: payload.variants
          ? {
              deleteMany: {},
              create: payload.variants.map((variant, index) => ({
                label: variant.label,
                sku: variant.sku || null,
                priceDelta: new Prisma.Decimal(variant.priceDelta || 0),
                sortOrder: index,
                isDefault: Boolean(variant.isDefault),
              })),
            }
          : undefined,
      },
      include: {
        category: true,
        shape: true,
        seller: true,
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
    });

    return serializeProduct(updated);
  }

  const product = demoProducts.find((item) => item.id === id);
  if (!product) {
    throw httpError('Product not found.', 404);
  }

  if (role !== 'ADMIN' && userId && product.sellerId !== userId) {
    throw httpError('You can only update products you own.', 403);
  }

  product.title = payload.title.trim();
  product.slug = normalizedSlug;
  product.description = payload.description.trim();
  product.aiDescription = payload.aiDescription?.trim() || null;
  product.highlights = Array.isArray(payload.highlights) ? payload.highlights : [];
  product.specs = Array.isArray(payload.specs) ? payload.specs : [];
  product.basePrice = String(payload.basePrice);
  product.categoryId = payload.categoryId;
  product.sellerId = payload.sellerId || product.sellerId || null;
  product.thumbnail = payload.thumbnail || null;
  product.customizable = payload.customizable ?? true;
  product.status = payload.status || 'ACTIVE';
  product.updatedAt = new Date();

  for (let index = demoProductImages.length - 1; index >= 0; index -= 1) {
    if (demoProductImages[index].productId === id) {
      demoProductImages.splice(index, 1);
    }
  }

  for (let index = demoProductVariants.length - 1; index >= 0; index -= 1) {
    if (demoProductVariants[index].productId === id) {
      demoProductVariants.splice(index, 1);
    }
  }

  const images = Array.isArray(payload.images)
    ? payload.images.map((image, index) => ({
        id: randomUUID(),
        productId: id,
        url: image.url,
        alt: image.alt || null,
        sortOrder: index,
      }))
    : [];

  const variants = Array.isArray(payload.variants)
    ? payload.variants.map((variant, index) => ({
        id: randomUUID(),
        productId: id,
        label: variant.label,
        sku: variant.sku || null,
        priceDelta: String(variant.priceDelta ?? 0),
        sortOrder: index,
        isDefault: Boolean(variant.isDefault),
      }))
    : [];

  demoProductImages.push(...images);
  demoProductVariants.push(...variants);

  return hydrateDemoProduct(product);
}

async function deleteProduct(id, userId, role = 'CUSTOMER') {
  if (runtime.useDb) {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw httpError('Product not found.', 404);
    }

    if (role !== 'ADMIN' && userId && product.sellerId !== userId) {
      throw httpError('You can only delete products you own.', 403);
    }

    await prisma.product.delete({
      where: { id },
    });
    return true;
  }

  const productIndex = demoProducts.findIndex((item) => item.id === id);
  if (productIndex === -1) {
    throw httpError('Product not found.', 404);
  }

  if (role !== 'ADMIN' && userId && demoProducts[productIndex].sellerId !== userId) {
    throw httpError('You can only delete products you own.', 403);
  }

  demoProducts.splice(productIndex, 1);

  for (let index = demoProductImages.length - 1; index >= 0; index -= 1) {
    if (demoProductImages[index].productId === id) {
      demoProductImages.splice(index, 1);
    }
  }

  for (let index = demoProductVariants.length - 1; index >= 0; index -= 1) {
    if (demoProductVariants[index].productId === id) {
      demoProductVariants.splice(index, 1);
    }
  }

  return true;
}

module.exports = {
  listProducts,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
};
