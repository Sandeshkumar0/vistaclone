import { formatPrice } from './formatPrice';

function normalizeKey(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toNumber(value) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function toTextList(value) {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => String(item || '').trim()).filter(Boolean);
  }

  return String(value)
    .split(/[\n,]/g)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function getProductCategoryLabel(product) {
  const categoryName = product?.category?.name || product?.category?.label;
  if (categoryName) return categoryName;

  const categorySlug = product?.category?.slug || product?.category;
  if (categorySlug) {
    return String(categorySlug)
      .split(/[-_]/g)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
  }

  return 'Print product';
}

export function getProductCategoryKey(product) {
  return normalizeKey(product?.category?.slug || product?.category?.name || product?.category || '');
}

export function matchesProductCategory(product, categoryQuery) {
  const normalizedQuery = normalizeKey(categoryQuery);
  if (!normalizedQuery) return true;

  const categoryKey = getProductCategoryKey(product);
  const titleKey = normalizeKey(product?.title || product?.name);
  const slugKey = normalizeKey(product?.slug);

  return [categoryKey, titleKey, slugKey].includes(normalizedQuery);
}

export function matchesProductSearch(product, searchQuery) {
  const normalizedQuery = normalizeKey(searchQuery);
  if (!normalizedQuery) return true;

  const searchTerms = normalizeKey([
    product?.title,
    product?.name,
    product?.slug,
    product?.description,
    product?.aiDescription,
    product?.category?.name,
    product?.category?.slug,
    ...(toTextList(product?.highlights) || []),
    ...(toTextList(product?.specs) || []),
  ].join(' '));

  return searchTerms.includes(normalizedQuery);
}

export function getProductBasePrice(product) {
  return toNumber(product?.basePrice ?? product?.price ?? 0);
}

export function getProductPriceLabel(product, variant = null) {
  const basePrice = getProductBasePrice(product);
  const variantDelta = toNumber(variant?.priceDelta ?? 0);
  return formatPrice(basePrice + variantDelta);
}

export function getProductDescription(product, experience = null) {
  const sellerDescription = String(product?.description || '').trim();
  if (sellerDescription) return sellerDescription;

  const aiDescription = String(product?.aiDescription || '').trim();
  if (aiDescription) return aiDescription;

  return (
    experience?.description ||
    `A customizable ${getProductCategoryLabel(product).toLowerCase()} product ready for seller templates and customer edits.`
  );
}

export function getProductHighlights(product, experience = null) {
  const highlights = [...toTextList(product?.highlights)];

  if (product?.customizable) {
    highlights.push('Editable template included');
  }

  if (product?.seller?.name) {
    highlights.push(`Sold by ${product.seller.name}`);
  }

  if (product?.images?.length) {
    highlights.push(`${product.images.length} seller-uploaded image${product.images.length === 1 ? '' : 's'}`);
  }

  if (experience?.highlights?.length) {
    highlights.push(...experience.highlights);
  }

  return Array.from(new Set(highlights)).filter(Boolean);
}

export function getProductSpecs(product, experience = null) {
  const specs = [...toTextList(product?.specs)];

  if (product?.variants?.length) {
    specs.push(`${product.variants.length} configurable option${product.variants.length === 1 ? '' : 's'}`);
  }

  if (product?.images?.length) {
    specs.push(`${product.images.length} uploaded image${product.images.length === 1 ? '' : 's'}`);
  }

  if (experience?.specs?.length) {
    specs.push(...experience.specs);
  }

  return Array.from(new Set(specs)).filter(Boolean);
}

export function getProductAiDescription(product, experience = null) {
  const aiDescription = String(product?.aiDescription || '').trim();
  if (aiDescription) return aiDescription;

  return (
    experience?.storyText ||
    `AI-generated helper copy for ${getProductCategoryLabel(product).toLowerCase()} products can appear here later.`
  );
}

export function getProductVariantLabel(variant) {
  return variant?.label || 'Standard';
}
