const bcrypt = require('bcrypt');
const { PrismaClient, Prisma } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.design.deleteMany();
  await prisma.uploadedAsset.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: 'SmartPrint Admin',
      email: 'admin@smartprint.com',
      password: await bcrypt.hash('Admin@123', 10),
      role: 'ADMIN',
    },
  });

  const seller = await prisma.user.create({
    data: {
      name: 'SmartPrint Seller',
      email: 'seller@smartprint.com',
      password: await bcrypt.hash('Admin@123', 10),
      role: 'SELLER',
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'SmartPrint Customer',
      email: 'customer@smartprint.com',
      password: await bcrypt.hash('Admin@123', 10),
      role: 'CUSTOMER',
    },
  });

  const categories = await prisma.category.createMany({
    data: [
      {
        name: 'Cards',
        slug: 'cards',
        description: 'Business cards and compact stationery.',
      },
      {
        name: 'Large Format',
        slug: 'large-format',
        description: 'Posters, banners, and display printing.',
      },
      {
        name: 'Apparel',
        slug: 'apparel',
        description: 'Branded shirts and wearable merchandise.',
      },
    ],
  });

  const categoryLookup = await prisma.category.findMany();
  const categoryBySlug = new Map(categoryLookup.map((category) => [category.slug, category]));

  const products = [
    {
      title: 'Card',
      slug: 'card',
      description: 'Clean, minimal business cards for brand introductions.',
      aiDescription: 'Professional visiting cards that help a brand make a clean first impression.',
      highlights: ['Professional first impression', 'Easy to customize', 'Seller supplied template'],
      specs: ['90 x 50 mm format', 'Glossy or matte finish', 'Single or double-sided print'],
      basePrice: new Prisma.Decimal('899'),
      categoryId: categoryBySlug.get('cards').id,
      thumbnail: 'https://placehold.co/1200x800/f7f5f1/2f2f2f?text=Card',
      customizable: true,
      status: 'ACTIVE',
      createdById: admin.id,
      images: {
        create: [
          {
            url: 'https://placehold.co/1200x800/f7f5f1/2f2f2f?text=Card',
            alt: 'Card preview',
            sortOrder: 0,
          },
        ],
      },
      variants: {
        create: [
          {
            label: 'Standard',
            sku: 'CARD-STD',
            priceDelta: new Prisma.Decimal('0'),
            sortOrder: 0,
            isDefault: true,
          },
        ],
      },
    },
    {
      title: 'Poster',
      slug: 'poster',
      description: 'Bold poster prints for promos, events, and launches.',
      aiDescription: 'Bold poster artwork with simple layout options for promotions and events.',
      highlights: ['Large format visibility', 'Promo-ready layout', 'Editable seller template'],
      specs: ['A2 / A1 style sizes', 'Matte or glossy output', 'Indoor display use'],
      basePrice: new Prisma.Decimal('1499'),
      categoryId: categoryBySlug.get('large-format').id,
      thumbnail: 'https://placehold.co/1200x800/f2ede4/3d3d3d?text=Poster',
      customizable: true,
      status: 'ACTIVE',
      createdById: admin.id,
      images: {
        create: [
          {
            url: 'https://placehold.co/1200x800/f2ede4/3d3d3d?text=Poster',
            alt: 'Poster preview',
            sortOrder: 0,
          },
        ],
      },
      variants: {
        create: [
          {
            label: 'A2',
            sku: 'POSTER-A2',
            priceDelta: new Prisma.Decimal('0'),
            sortOrder: 0,
            isDefault: true,
          },
        ],
      },
    },
    {
      title: 'Banner',
      slug: 'banner',
      description: 'Event banners with a spacious layout for bold typography.',
      aiDescription: 'Event banners built for storefronts, campaigns, and bold call-to-action messages.',
      highlights: ['High-impact display', 'Event and storefront use', 'Print-ready template'],
      specs: ['Wide-format printing', 'Weather-safe options', 'Custom size support'],
      basePrice: new Prisma.Decimal('2499'),
      categoryId: categoryBySlug.get('large-format').id,
      thumbnail: 'https://placehold.co/1200x800/edf2f2/2b4b57?text=Banner',
      customizable: true,
      status: 'ACTIVE',
      createdById: admin.id,
      images: {
        create: [
          {
            url: 'https://placehold.co/1200x800/edf2f2/2b4b57?text=Banner',
            alt: 'Banner preview',
            sortOrder: 0,
          },
        ],
      },
      variants: {
        create: [
          {
            label: '6 x 2 ft',
            sku: 'BANNER-6X2',
            priceDelta: new Prisma.Decimal('0'),
            sortOrder: 0,
            isDefault: true,
          },
        ],
      },
    },
    {
      title: 'T-Shirt',
      slug: 't-shirt',
      description: 'Soft print-ready t-shirts for branded merchandise.',
      aiDescription: 'Soft merch-ready t-shirts for teams, drops, and branded campaigns.',
      highlights: ['Merch and team wear', 'Comfortable everyday fit', 'Custom artwork placement'],
      specs: ['Front and back print areas', 'Multiple size options', 'Cotton or blend finish'],
      basePrice: new Prisma.Decimal('1199'),
      categoryId: categoryBySlug.get('apparel').id,
      thumbnail: 'https://placehold.co/1200x800/f4f0f7/4b355c?text=T-Shirt',
      customizable: true,
      status: 'ACTIVE',
      createdById: admin.id,
      images: {
        create: [
          {
            url: 'https://placehold.co/1200x800/f4f0f7/4b355c?text=T-Shirt',
            alt: 'T-shirt preview',
            sortOrder: 0,
          },
        ],
      },
      variants: {
        create: [
          {
            label: 'M',
            sku: 'TSHIRT-M',
            priceDelta: new Prisma.Decimal('0'),
            sortOrder: 0,
            isDefault: true,
          },
        ],
      },
    },
  ];

  for (const product of products) {
    await prisma.product.create({
      data: product,
    });
  }

  await prisma.uploadedAsset.create({
    data: {
      userId: admin.id,
      fileName: 'Sample seller upload',
      fileUrl: '/assets/seller-upload-placeholder.svg',
      mimeType: 'image/svg+xml',
    },
  });

  console.log('Seeded admin, seller, customer, categories, and products.');
}

main()
  .catch((error) => {
    if (
      error?.name === 'PrismaClientInitializationError' ||
      String(error?.message || '').includes('Authentication failed against database server')
    ) {
      console.warn(
        'Skipping Prisma seed because the database credentials in DATABASE_URL are not valid. The app can still run in demo mode, but PostgreSQL seeding needs a valid database login.',
      );
      return;
    }

    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
