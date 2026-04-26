function toJsonValue(value) {
  if (value == null) {
    return value;
  }

  if (typeof value?.toJSON === 'function') {
    return value.toJSON();
  }

  return value;
}

function serializeUser(user) {
  if (!user) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function serializeCategory(category) {
  if (!category) return null;

  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description || null,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

function serializeProduct(product) {
  if (!product) return null;

  const category = serializeCategory(product.category);
  const seller = serializeUser(product.seller);
  const shape = product.shape
    ? {
        id: product.shape.id,
        categoryId: product.shape.categoryId,
        name: product.shape.name,
        slug: product.shape.slug,
        description: product.shape.description || null,
        thumbnail: product.shape.thumbnail || null,
      }
    : null;
  const images = (product.images || []).map((image) => ({
    id: image.id,
    url: image.url,
    alt: image.alt || null,
    sortOrder: image.sortOrder,
  }));

  const variants = (product.variants || []).map((variant) => ({
    id: variant.id,
    label: variant.label,
    sku: variant.sku || null,
    priceDelta: variant.priceDelta?.toString ? variant.priceDelta.toString() : String(variant.priceDelta ?? 0),
    sortOrder: variant.sortOrder,
    isDefault: Boolean(variant.isDefault),
  }));
  const pricingTiers = (product.pricingTiers || []).map((tier) => ({
    id: tier.id,
    quantity: tier.quantity,
    price: tier.price?.toString ? tier.price.toString() : String(tier.price ?? 0),
    createdAt: tier.createdAt,
    updatedAt: tier.updatedAt,
  }));

  const basePrice = product.basePrice?.toString ? product.basePrice.toString() : String(product.basePrice ?? 0);

  return {
    id: product.id,
    title: product.title,
    name: product.title,
    slug: product.slug,
    description: product.description,
    aiDescription: product.aiDescription || null,
    highlights: toJsonValue(product.highlights) || [],
    specs: toJsonValue(product.specs) || [],
    basePrice,
    price: basePrice,
    categoryId: product.categoryId,
    category,
    shape,
    sellerId: product.sellerId || null,
    seller,
    thumbnail: product.thumbnail || null,
    imageUrl: product.thumbnail || images[0]?.url || null,
    images,
    customizable: Boolean(product.customizable),
    status: product.status,
    variants,
    pricingTiers,
    createdById: product.createdById || null,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

function serializeOrder(order) {
  if (!order) return null;

  const unitPrice = order.unitPrice?.toString ? order.unitPrice.toString() : String(order.unitPrice ?? 0);
  const totalAmount = order.totalAmount?.toString ? order.totalAmount.toString() : String(order.totalAmount ?? 0);

  return {
    id: order.id,
    customerId: order.customerId,
    sellerId: order.sellerId,
    productId: order.productId,
    product: order.product ? serializeProduct(order.product) : null,
    seller: order.seller ? serializeUser(order.seller) : null,
    customer: order.customer ? serializeUser(order.customer) : null,
    designId: order.designId || null,
    design: order.design ? serializeDesign(order.design) : null,
    designJson: toJsonValue(order.designJson),
    previewImage: order.previewImage || null,
    quantity: order.quantity,
    unitPrice,
    totalAmount,
    status: order.status,
    paymentProvider: order.paymentProvider || null,
    paymentStatus: order.paymentStatus,
    shippingName: order.shippingName,
    shippingEmail: order.shippingEmail,
    shippingPhone: order.shippingPhone,
    shippingAddress: toJsonValue(order.shippingAddress),
    notes: order.notes || null,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

function serializeDesign(design) {
  if (!design) return null;

  return {
    id: design.id,
    userId: design.userId,
    productId: design.productId,
    product: design.product ? serializeProduct(design.product) : null,
    name: design.name,
    canvasJson: toJsonValue(design.canvasJson),
    previewImage: design.previewImage || null,
    side: design.side,
    createdAt: design.createdAt,
    updatedAt: design.updatedAt,
  };
}

function serializeAsset(asset) {
  if (!asset) return null;

  return {
    id: asset.id,
    userId: asset.userId,
    fileName: asset.fileName,
    fileUrl: asset.fileUrl,
    mimeType: asset.mimeType,
    createdAt: asset.createdAt,
  };
}

function serializeCartItem(item, resolved = {}) {
  if (!item) return null;

  return {
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    variantId: item.variantId || null,
    designId: item.designId || null,
    unitPrice: item.unitPrice?.toString ? item.unitPrice.toString() : String(item.unitPrice ?? 0),
    calculatedPrice: item.calculatedPrice?.toString
      ? item.calculatedPrice.toString()
      : String(item.calculatedPrice ?? 0),
    product: resolved.product || null,
    variant: resolved.variant || null,
    design: resolved.design || null,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

function serializeCart(cart, items = []) {
  if (!cart) return null;

  return {
    id: cart.id,
    userId: cart.userId,
    status: cart.status,
    items,
    createdAt: cart.createdAt,
    updatedAt: cart.updatedAt,
  };
}

module.exports = {
  serializeUser,
  serializeCategory,
  serializeProduct,
  serializeDesign,
  serializeAsset,
  serializeCartItem,
  serializeCart,
  serializeOrder,
};
