function validateDesignPayload(body) {
  const { productId, name, canvasJson } = body || {};

  if (!productId || !name || !canvasJson) {
    return 'productId, name, and canvasJson are required.';
  }

  return null;
}

module.exports = {
  validateDesignPayload,
};
