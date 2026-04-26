function validateProductPayload(body) {
  const { title, slug, description, basePrice, categoryId } = body || {};

  if (!title || !slug || !description || basePrice == null || !categoryId) {
    return 'Title, slug, description, basePrice, and categoryId are required.';
  }

  return null;
}

module.exports = {
  validateProductPayload,
};
