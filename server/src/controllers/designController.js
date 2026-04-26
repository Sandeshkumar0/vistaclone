const { asyncHandler } = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');
const designService = require('../services/designService');
const { validateDesignPayload } = require('../validations/designValidation');

const getMyDesigns = asyncHandler(async (req, res) => {
  const designs = await designService.listDesignsByUser(req.user.id);
  res.json({ designs });
});

const getDesignById = asyncHandler(async (req, res) => {
  const design = await designService.getDesignById(req.params.id, req.user.id);

  if (!design) {
    throw httpError('Design not found.', 404);
  }

  res.json({ design });
});

const createDesign = asyncHandler(async (req, res) => {
  const validationError = validateDesignPayload(req.body);
  if (validationError) {
    throw httpError(validationError, 400);
  }

  const design = await designService.saveDesign({
    ...req.body,
    userId: req.user.id,
  });

  res.status(201).json({ design });
});

const updateDesign = asyncHandler(async (req, res) => {
  const validationError = validateDesignPayload(req.body);
  if (validationError) {
    throw httpError(validationError, 400);
  }

  const design = await designService.updateDesign(req.params.id, req.user.id, req.body);
  res.json({ design });
});

const deleteDesign = asyncHandler(async (req, res) => {
  await designService.deleteDesign(req.params.id, req.user.id);
  res.json({ message: 'Design deleted successfully.' });
});

module.exports = {
  getMyDesigns,
  getDesignById,
  createDesign,
  updateDesign,
  deleteDesign,
};
