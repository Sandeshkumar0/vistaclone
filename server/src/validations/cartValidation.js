function validateCartItemPayload(body) {
  const { productId, quantity } = body || {};

  if (!productId) {
    return 'productId is required.';
  }

  if (quantity != null && Number(quantity) <= 0) {
    return 'quantity must be greater than zero.';
  }

  return null;
}

module.exports = {
  validateCartItemPayload,
};
