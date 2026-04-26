const bcrypt = require('bcrypt');
const { randomUUID } = require('node:crypto');

const adminPassword = bcrypt.hashSync('Admin@123', 10);

const demoUsers = [
  {
    id: 'user-admin',
    name: 'SmartPrint Admin',
    email: 'admin@smartprint.com',
    password: adminPassword,
    role: 'ADMIN',
    createdAt: new Date('2026-04-20T00:00:00.000Z'),
    updatedAt: new Date('2026-04-20T00:00:00.000Z'),
  },
  {
    id: 'user-seller',
    name: 'Vista Seller',
    email: 'seller@smartprint.com',
    password: adminPassword,
    role: 'SELLER',
    createdAt: new Date('2026-04-20T00:00:00.000Z'),
    updatedAt: new Date('2026-04-20T00:00:00.000Z'),
  },
  {
    id: 'user-customer',
    name: 'Demo Customer',
    email: 'customer@smartprint.com',
    password: adminPassword,
    role: 'CUSTOMER',
    createdAt: new Date('2026-04-20T00:00:00.000Z'),
    updatedAt: new Date('2026-04-20T00:00:00.000Z'),
  },
];

const demoCategories = [
  {
    id: 'cat-cards',
    name: 'Cards',
    slug: 'cards',
    description: 'Business cards and small branded stationery.',
    createdAt: new Date('2026-04-20T00:00:00.000Z'),
    updatedAt: new Date('2026-04-20T00:00:00.000Z'),
  },
  {
    id: 'cat-large-format',
    name: 'Large Format',
    slug: 'large-format',
    description: 'Poster and banner products for promotions.',
    createdAt: new Date('2026-04-20T00:00:00.000Z'),
    updatedAt: new Date('2026-04-20T00:00:00.000Z'),
  },
  {
    id: 'cat-apparel',
    name: 'Apparel',
    slug: 'apparel',
    description: 'T-shirts and branded wearables.',
    createdAt: new Date('2026-04-20T00:00:00.000Z'),
    updatedAt: new Date('2026-04-20T00:00:00.000Z'),
  },
];

const demoProducts = [
  {
    id: 'card',
    title: 'Card',
    slug: 'card',
    description: 'Clean, minimal business cards for brand introductions.',
    aiDescription: 'Professional visiting cards that help a brand make a clean first impression.',
    highlights: ['Professional first impression', 'Easy to customize', 'Seller supplied template'],
    specs: ['90 x 50 mm format', 'Glossy or matte finish', 'Single or double-sided print'],
    basePrice: '899',
    categoryId: 'cat-cards',
    sellerId: 'user-seller',
    thumbnail: 'https://placehold.co/1200x800/f7f5f1/2f2f2f?text=Card',
    customizable: true,
    status: 'ACTIVE',
    createdById: 'user-admin',
    createdAt: new Date('2026-04-21T00:00:00.000Z'),
    updatedAt: new Date('2026-04-21T00:00:00.000Z'),
  },
  {
    id: 'poster',
    title: 'Poster',
    slug: 'poster',
    description: 'Bold poster prints for promos, events, and launches.',
    aiDescription: 'Bold poster artwork with simple layout options for promotions and events.',
    highlights: ['Large format visibility', 'Promo-ready layout', 'Editable seller template'],
    specs: ['A2 / A1 style sizes', 'Matte or glossy output', 'Indoor display use'],
    basePrice: '1499',
    categoryId: 'cat-large-format',
    sellerId: 'user-seller',
    thumbnail: 'https://placehold.co/1200x800/f2ede4/3d3d3d?text=Poster',
    customizable: true,
    status: 'ACTIVE',
    createdById: 'user-admin',
    createdAt: new Date('2026-04-20T00:00:00.000Z'),
    updatedAt: new Date('2026-04-20T00:00:00.000Z'),
  },
  {
    id: 'banner',
    title: 'Banner',
    slug: 'banner',
    description: 'Event banners with a spacious layout for bold typography.',
    aiDescription: 'Event banners built for storefronts, campaigns, and bold call-to-action messages.',
    highlights: ['High-impact display', 'Event and storefront use', 'Print-ready template'],
    specs: ['Wide-format printing', 'Weather-safe options', 'Custom size support'],
    basePrice: '2499',
    categoryId: 'cat-large-format',
    sellerId: 'user-seller',
    thumbnail: 'https://placehold.co/1200x800/edf2f2/2b4b57?text=Banner',
    customizable: true,
    status: 'ACTIVE',
    createdById: 'user-admin',
    createdAt: new Date('2026-04-19T00:00:00.000Z'),
    updatedAt: new Date('2026-04-19T00:00:00.000Z'),
  },
  {
    id: 'tshirt',
    title: 'T-Shirt',
    slug: 't-shirt',
    description: 'Soft print-ready t-shirts for branded merchandise.',
    aiDescription: 'Soft merch-ready t-shirts for teams, drops, and branded campaigns.',
    highlights: ['Merch and team wear', 'Comfortable everyday fit', 'Custom artwork placement'],
    specs: ['Front and back print areas', 'Multiple size options', 'Cotton or blend finish'],
    basePrice: '1199',
    categoryId: 'cat-apparel',
    sellerId: 'user-seller',
    thumbnail: 'https://placehold.co/1200x800/f4f0f7/4b355c?text=T-Shirt',
    customizable: true,
    status: 'ACTIVE',
    createdById: 'user-admin',
    createdAt: new Date('2026-04-18T00:00:00.000Z'),
    updatedAt: new Date('2026-04-18T00:00:00.000Z'),
  },
];

const demoProductImages = [
  {
    id: 'img-card-1',
    productId: 'card',
    url: 'https://placehold.co/1200x800/f7f5f1/2f2f2f?text=Card',
    alt: 'Card preview',
    sortOrder: 0,
  },
  {
    id: 'img-poster-1',
    productId: 'poster',
    url: 'https://placehold.co/1200x800/f2ede4/3d3d3d?text=Poster',
    alt: 'Poster preview',
    sortOrder: 0,
  },
  {
    id: 'img-banner-1',
    productId: 'banner',
    url: 'https://placehold.co/1200x800/edf2f2/2b4b57?text=Banner',
    alt: 'Banner preview',
    sortOrder: 0,
  },
  {
    id: 'img-tshirt-1',
    productId: 'tshirt',
    url: 'https://placehold.co/1200x800/f4f0f7/4b355c?text=T-Shirt',
    alt: 'T-shirt preview',
    sortOrder: 0,
  },
];

const demoProductVariants = [
  {
    id: 'variant-card-a6',
    productId: 'card',
    label: 'Standard',
    sku: 'CARD-STD',
    priceDelta: '0',
    sortOrder: 0,
    isDefault: true,
  },
  {
    id: 'variant-poster-a2',
    productId: 'poster',
    label: 'A2',
    sku: 'POSTER-A2',
    priceDelta: '0',
    sortOrder: 0,
    isDefault: true,
  },
  {
    id: 'variant-banner-large',
    productId: 'banner',
    label: '6 x 2 ft',
    sku: 'BANNER-6X2',
    priceDelta: '0',
    sortOrder: 0,
    isDefault: true,
  },
  {
    id: 'variant-tshirt-m',
    productId: 'tshirt',
    label: 'M',
    sku: 'TSHIRT-M',
    priceDelta: '0',
    sortOrder: 0,
    isDefault: true,
  },
];

const demoDesigns = [];
const demoOrders = [
  {
    id: 'order-1',
    customerId: 'user-customer',
    sellerId: 'user-seller',
    productId: 'card',
    designId: null,
    designJson: {
      objects: [],
    },
    previewImage: 'https://placehold.co/1200x800/f7f5f1/2f2f2f?text=Card+Preview',
    quantity: 100,
    unitPrice: '899',
    totalAmount: '899',
    status: 'PENDING',
    paymentProvider: 'RAZORPAY',
    paymentStatus: 'PENDING',
    shippingName: 'Demo Customer',
    shippingEmail: 'customer@smartprint.com',
    shippingPhone: '9999999999',
    shippingAddress: {
      line1: 'Demo address line 1',
      line2: 'Demo address line 2',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
      country: 'India',
    },
    notes: 'Demo order for seller dashboard',
    createdAt: new Date('2026-04-21T00:00:00.000Z'),
    updatedAt: new Date('2026-04-21T00:00:00.000Z'),
  },
];
const demoUploadedAssets = [
  {
    id: 'asset-sample-seller',
    userId: 'user-admin',
    fileName: 'Sample seller upload',
    fileUrl: '/assets/seller-upload-placeholder.svg',
    mimeType: 'image/svg+xml',
    createdAt: new Date('2026-04-21T00:00:00.000Z'),
  },
];
const demoCarts = [];
const demoCartItems = [];

function addDemoUser({ name, email, password, role = 'CUSTOMER' }) {
  const user = {
    id: randomUUID(),
    name,
    email,
    password,
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  demoUsers.push(user);
  return user;
}

function addDemoProduct(product) {
  demoProducts.push(product);
  return product;
}

function addDemoCategory(category) {
  demoCategories.push(category);
  return category;
}

function ensureDemoCart(userId) {
  let cart = demoCarts.find((item) => item.userId === userId);

  if (!cart) {
    cart = {
      id: randomUUID(),
      userId,
      status: 'ACTIVE',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    demoCarts.push(cart);
  }

  return cart;
}

function addDemoDesign(design) {
  const record = {
    id: randomUUID(),
    side: 'FRONT',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...design,
  };

  demoDesigns.push(record);
  return record;
}

function addDemoOrder(order) {
  const record = {
    id: randomUUID(),
    status: 'PENDING',
    paymentStatus: 'PENDING',
    ...order,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  demoOrders.push(record);
  return record;
}

function addDemoAsset(asset) {
  const record = {
    id: randomUUID(),
    createdAt: new Date(),
    ...asset,
  };

  demoUploadedAssets.push(record);
  return record;
}

function addDemoCartItem(item) {
  const record = {
    id: randomUUID(),
    quantity: 1,
    ...item,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  demoCartItems.push(record);
  return record;
}

function getDemoProductImages(productId) {
  return demoProductImages.filter((item) => item.productId === productId);
}

function getDemoProductVariants(productId) {
  return demoProductVariants.filter((item) => item.productId === productId);
}

module.exports = {
  demoUsers,
  demoCategories,
  demoProducts,
  demoProductImages,
  demoProductVariants,
  demoDesigns,
  demoOrders,
  demoUploadedAssets,
  demoCarts,
  demoCartItems,
  addDemoUser,
  addDemoProduct,
  addDemoCategory,
  ensureDemoCart,
  addDemoDesign,
  addDemoOrder,
  addDemoAsset,
  addDemoCartItem,
  getDemoProductImages,
  getDemoProductVariants,
};
