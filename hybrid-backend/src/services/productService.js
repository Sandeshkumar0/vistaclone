const path = require('path');
const { randomUUID } = require('node:crypto');
const { readData, writeData } = require('../utils/fileHandler');
const { httpError } = require('../utils/httpError');
const { canUseMongo } = require('../config/db');

const PRODUCTS_FILE = path.join(__dirname, '..', '..', 'data', 'products.json');

function getProductModel() {
  // eslint-disable-next-line global-require
  const Product = require('../models/Product');
  return Product;
}

function validateProductPayload(payload) {
  const title = String(payload.title || '').trim();
  const price = Number(payload.price);
  const description = String(payload.description || '').trim();
  const imageUrl = String(payload.imageUrl || '').trim();

  if (!title || !description || Number.isNaN(price)) {
    throw httpError('Title, price, and description are required.', 400);
  }

  return {
    title,
    price,
    description,
    imageUrl,
  };
}

async function createProduct(payload, sellerId) {
  const data = validateProductPayload(payload);

  if (!sellerId) {
    throw httpError('Seller id is required to create a product.', 400);
  }

  if (canUseMongo()) {
    const Product = getProductModel();
    const product = await Product.create({
      ...data,
      sellerId,
    });

    return product.toObject();
  }

  const products = readData(PRODUCTS_FILE);
  const product = {
    id: randomUUID(),
    ...data,
    sellerId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  products.push(product);
  writeData(PRODUCTS_FILE, products);
  return product;
}

async function getAllProducts() {
  if (canUseMongo()) {
    const Product = getProductModel();
    return Product.find().sort({ createdAt: -1 }).lean();
  }

  return readData(PRODUCTS_FILE);
}

async function getProductById(productId) {
  if (canUseMongo()) {
    const Product = getProductModel();
    return Product.findOne({ id: productId }).lean();
  }

  const products = readData(PRODUCTS_FILE);
  return products.find((item) => item.id === productId) || null;
}

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
};
