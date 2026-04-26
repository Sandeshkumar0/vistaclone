const { prisma } = require('../config/db');
const runtime = require('../config/runtime');
const { httpError } = require('../utils/httpError');
const { calculateVariantPrice, calculateLineTotal } = require('../utils/pricing');
const { serializeCart, serializeCartItem, serializeProduct, serializeDesign } = require('../utils/serializers');
const { ensureDemoCart, demoCartItems } = require('../data/demoStore');
const productService = require('./productService');
const designService = require('./designService');
const { randomUUID } = require('node:crypto');

function resolveDefaultVariant(product) {
  return product.variants?.find((variant) => variant.isDefault) || product.variants?.[0] || null;
}

async function getCart(userId) {
  if (!runtime.useDb) {
    const cart = ensureDemoCart(userId);
    const items = await Promise.all(
      demoCartItems
        .filter((item) => item.cartId === cart.id)
        .map(async (item) => {
          const selectedProduct = await productService.getProductById(item.productId);
          const selectedVariant =
            selectedProduct?.variants?.find((variant) => variant.id === item.variantId) || null;
          const selectedDesign = item.designId
            ? await designService.getDesignById(item.designId, userId)
            : null;

          return serializeCartItem(item, {
            product: selectedProduct,
            variant: selectedVariant,
            design: selectedDesign,
          });
        }),
    );

    return serializeCart(cart, items);
  }

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            include: {
              category: true,
              images: true,
              variants: true,
            },
          },
          variant: true,
          design: true,
        },
      },
    },
  });

  if (!cart) {
    return serializeCart(
      {
        id: null,
        userId,
        status: 'ACTIVE',
      },
      [],
    );
  }

  return serializeCart(
    cart,
    cart.items.map((item) =>
      serializeCartItem(item, {
        product: serializeProduct(item.product),
        variant: item.variant
          ? {
              id: item.variant.id,
              label: item.variant.label,
              sku: item.variant.sku,
              priceDelta: item.variant.priceDelta.toString(),
              sortOrder: item.variant.sortOrder,
              isDefault: item.variant.isDefault,
            }
          : null,
        design: item.design ? serializeDesign(item.design) : null,
      }),
    ),
  );
}

async function addCartItem(userId, payload) {
  const product = await productService.getProductById(payload.productId);
  if (!product) {
    throw httpError('Product not found.', 404);
  }

  const variant = payload.variantId
    ? product.variants.find((entry) => entry.id === payload.variantId)
    : resolveDefaultVariant(product);

  const unitPrice = calculateVariantPrice(product.basePrice, variant?.priceDelta || 0);
  const quantity = Math.max(1, Number(payload.quantity) || 1);
  const calculatedPrice = calculateLineTotal(unitPrice, quantity);
  const cart = runtime.useDb
    ? await prisma.cart.upsert({
        where: { userId },
        update: {},
        create: { userId },
      })
    : ensureDemoCart(userId);

  if (runtime.useDb) {
    const item = await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: product.id,
        quantity,
        variantId: variant?.id || null,
        designId: payload.designId || null,
        unitPrice,
        calculatedPrice,
      },
      include: {
        product: {
          include: {
            category: true,
            images: true,
            variants: true,
          },
        },
        variant: true,
        design: true,
      },
    });

    return getCart(userId).then((state) => ({
      cart: state,
      item: serializeCartItem(item, {
        product: serializeProduct(item.product),
        variant: item.variant
          ? {
              id: item.variant.id,
              label: item.variant.label,
              sku: item.variant.sku,
              priceDelta: item.variant.priceDelta.toString(),
              sortOrder: item.variant.sortOrder,
              isDefault: item.variant.isDefault,
            }
          : null,
        design: item.design ? serializeDesign(item.design) : null,
      }),
    }));
  }

  const existing = demoCartItems.find(
    (item) =>
      item.cartId === cart.id &&
      item.productId === product.id &&
      item.variantId === (variant?.id || null) &&
      item.designId === (payload.designId || null),
  );

  if (existing) {
    existing.quantity += quantity;
    existing.calculatedPrice = String(calculateLineTotal(unitPrice, existing.quantity));
    existing.updatedAt = new Date();
  } else {
    demoCartItems.push({
      id: randomUUID(),
      cartId: cart.id,
      productId: product.id,
      quantity,
      variantId: variant?.id || null,
      designId: payload.designId || null,
      unitPrice: String(unitPrice),
      calculatedPrice: String(calculatedPrice),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  return getCart(userId);
}

async function updateCartItem(userId, itemId, payload) {
  if (runtime.useDb) {
    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      throw httpError('Cart not found.', 404);
    }

    const item = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cartId: cart.id,
      },
      include: {
        product: {
          include: {
            category: true,
            images: true,
            variants: true,
          },
        },
        variant: true,
        design: true,
      },
    });

    if (!item) {
      throw httpError('Cart item not found.', 404);
    }

    const product = serializeProduct(item.product);
    const variant = payload.variantId
      ? product.variants.find((entry) => entry.id === payload.variantId)
      : product.variants.find((entry) => entry.id === item.variantId) || resolveDefaultVariant(product);

    const quantity = Math.max(1, Number(payload.quantity) || 1);
    const unitPrice = calculateVariantPrice(product.basePrice, variant?.priceDelta || 0);
    const calculatedPrice = calculateLineTotal(unitPrice, quantity);

    await prisma.cartItem.update({
      where: { id: itemId },
      data: {
        quantity,
        variantId: variant?.id || null,
        designId: payload.designId ?? item.designId,
        unitPrice,
        calculatedPrice,
      },
    });

    return getCart(userId);
  }

  const cart = ensureDemoCart(userId);
  const item = demoCartItems.find((entry) => entry.id === itemId && entry.cartId === cart.id);
  if (!item) {
    throw httpError('Cart item not found.', 404);
  }

  const product = await productService.getProductById(item.productId);
  const variant = payload.variantId
    ? product.variants.find((entry) => entry.id === payload.variantId)
    : product.variants.find((entry) => entry.id === item.variantId) || resolveDefaultVariant(product);
  const quantity = Math.max(1, Number(payload.quantity) || 1);
  const unitPrice = calculateVariantPrice(product.basePrice, variant?.priceDelta || 0);
  const calculatedPrice = calculateLineTotal(unitPrice, quantity);

  item.quantity = quantity;
  item.variantId = variant?.id || null;
  item.designId = payload.designId ?? item.designId;
  item.unitPrice = String(unitPrice);
  item.calculatedPrice = String(calculatedPrice);
  item.updatedAt = new Date();

  return getCart(userId);
}

async function removeCartItem(userId, itemId) {
  if (runtime.useDb) {
    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      throw httpError('Cart not found.', 404);
    }

    await prisma.cartItem.deleteMany({
      where: {
        id: itemId,
        cartId: cart.id,
      },
    });

    return getCart(userId);
  }

  const cart = ensureDemoCart(userId);
  const index = demoCartItems.findIndex((entry) => entry.id === itemId && entry.cartId === cart.id);
  if (index === -1) {
    throw httpError('Cart item not found.', 404);
  }

  demoCartItems.splice(index, 1);
  return getCart(userId);
}

async function clearCart(userId) {
  if (runtime.useDb) {
    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      return getCart(userId);
    }

    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id },
    });

    return getCart(userId);
  }

  const cart = ensureDemoCart(userId);
  for (let index = demoCartItems.length - 1; index >= 0; index -= 1) {
    if (demoCartItems[index].cartId === cart.id) {
      demoCartItems.splice(index, 1);
    }
  }

  return getCart(userId);
}

module.exports = {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
};
