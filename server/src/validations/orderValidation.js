function validateCheckoutPayload(body) {
  const { shippingAddress, shippingName, shippingEmail, shippingPhone } = body || {};

  if (!shippingName || !shippingEmail || !shippingPhone) {
    return 'Shipping name, email, and phone are required.';
  }

  if (!shippingAddress || typeof shippingAddress !== 'object') {
    return 'Shipping address is required.';
  }

  const { line1, city, state, postalCode, country } = shippingAddress;
  if (!line1 || !city || !state || !postalCode || !country) {
    return 'Complete shipping address is required.';
  }

  return null;
}

module.exports = {
  validateCheckoutPayload,
};
