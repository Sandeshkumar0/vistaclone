const DEFAULT_DISCOUNT_RATE = 0.1;
const DEFAULT_SHIPPING_FEE = 49;
const FREE_SHIPPING_THRESHOLD = 1000;

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function getItemBaseUnitPrice(item) {
  if (!item) return 0;
  if (item.unitPrice != null) return toNumber(item.unitPrice);
  if (item.calculatedPrice != null && item.quantity) {
    return toNumber(item.calculatedPrice) / Math.max(1, Number(item.quantity));
  }
  return toNumber(item.product?.basePrice || item.product?.price || 0);
}

export function getItemPricing(item) {
  const quantity = Math.max(1, Number(item?.quantity) || 1);
  const baseUnit = getItemBaseUnitPrice(item);
  const baseLine = baseUnit * quantity;

  // TODO: Replace dummy discount with your real formula.
  const discount = baseLine * DEFAULT_DISCOUNT_RATE;
  const discountedLine = Math.max(0, baseLine - discount);

  return {
    quantity,
    baseUnit,
    baseLine,
    discount,
    discountedLine,
  };
}

export function getCartTotals(cart) {
  const items = cart?.items || [];
  const lines = items.map(getItemPricing);
  const baseSubtotal = lines.reduce((sum, line) => sum + line.baseLine, 0);
  const discountTotal = lines.reduce((sum, line) => sum + line.discount, 0);
  const discountedSubtotal = Math.max(0, baseSubtotal - discountTotal);

  const shipping = baseSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : DEFAULT_SHIPPING_FEE;
  const total = discountedSubtotal + shipping;

  return {
    baseSubtotal,
    discountTotal,
    discountedSubtotal,
    shipping,
    total,
  };
}
