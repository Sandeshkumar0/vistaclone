const { randomUUID } = require('node:crypto');
const { prisma } = require('../config/db');
const runtime = require('../config/runtime');
const { serializeAsset } = require('../utils/serializers');
const { demoUploadedAssets } = require('../data/demoStore');

async function registerUpload(payload) {
  const record = {
    userId: payload.userId,
    fileName: payload.fileName,
    fileUrl: payload.fileUrl,
    mimeType: payload.mimeType,
  };

  if (runtime.useDb) {
    const asset = await prisma.uploadedAsset.create({
      data: record,
    });

    return serializeAsset(asset);
  }

  const asset = {
    id: randomUUID(),
    ...record,
    createdAt: new Date(),
  };

  demoUploadedAssets.push(asset);
  return serializeAsset(asset);
}

async function listUploadsByUser(userId) {
  if (!runtime.useDb) {
    return demoUploadedAssets.filter((asset) => asset.userId === userId).map(serializeAsset);
  }

  const assets = await prisma.uploadedAsset.findMany({
    where: { userId },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return assets.map(serializeAsset);
}

module.exports = {
  registerUpload,
  listUploadsByUser,
};
