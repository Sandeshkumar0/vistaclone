const { asyncHandler } = require('../utils/asyncHandler');

const getCanvaConfig = asyncHandler(async (_req, res) => {
  const canvaClientId = process.env.CANVA_CLIENT_ID || process.env.VITE_CANVA_CLIENT_ID || '';

  res.json({
    enabled: Boolean(canvaClientId),
    apiKey: canvaClientId,
    canvaClientId,
  });
});

module.exports = {
  getCanvaConfig,
};
