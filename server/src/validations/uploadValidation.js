function validateUploadPayload(body) {
  const { fileName, fileUrl, mimeType } = body || {};

  if (!fileName || !fileUrl || !mimeType) {
    return 'fileName, fileUrl, and mimeType are required.';
  }

  return null;
}

module.exports = {
  validateUploadPayload,
};
