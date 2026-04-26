function toNumberPrice(value) {
  if (value == null) {
    return 0;
  }

  const parsed = Number(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function calculateVariantPrice(basePrice, variantPriceDelta = 0) {
  return toNumberPrice(basePrice) + toNumberPrice(variantPriceDelta);
}

function calculateLineTotal(unitPrice, quantity = 1) {
  return toNumberPrice(unitPrice) * Math.max(1, Number(quantity) || 1);
}

module.exports = {
  toNumberPrice,
  calculateVariantPrice,
  calculateLineTotal,
};
