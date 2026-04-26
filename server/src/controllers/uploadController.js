const { asyncHandler } = require('../utils/asyncHandler');
const { httpError } = require('../utils/httpError');
const uploadService = require('../services/uploadService');
const { validateUploadPayload } = require('../validations/uploadValidation');

const getMyUploads = asyncHandler(async (req, res) => {
  const uploads = await uploadService.listUploadsByUser(req.user.id);
  res.json({ uploads });
});

const createUpload = asyncHandler(async (req, res) => {
  const validationError = validateUploadPayload(req.body);
  if (validationError) {
    throw httpError(validationError, 400);
  }

  const uploadedAsset = await uploadService.registerUpload({
    ...req.body,
    userId: req.user.id,
  });

  res.status(201).json({ uploadedAsset });
});

module.exports = {
  getMyUploads,
  createUpload,
};
