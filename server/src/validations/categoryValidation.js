function validateCategoryPayload(body) {
  const { name, slug } = body || {};

  if (!name || !slug) {
    return 'Category name and slug are required.';
  }

  return null;
}

module.exports = {
  validateCategoryPayload,
};
