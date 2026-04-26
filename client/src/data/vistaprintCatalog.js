const placeholderImage = (label, background = 'f8fafc', textColor = '0f172a') =>
  `https://placehold.co/960x640/${background}/${textColor}?text=${encodeURIComponent(label)}`;

export const featuredCategories = [
  {
    name: 'Visiting Cards',
    slug: 'visiting-cards',
    image: '/assets/categories/visiting-cards-hero.svg',
    description: 'Classic, premium, and rounded business cards.',
  },
  {
    name: 'Posters',
    slug: 'posters',
    image: placeholderImage('Posters', 'fef3c7', '92400e'),
    description: 'Bold promotional posters and display prints.',
  },
  {
    name: 'Caps',
    slug: 'caps',
    image: placeholderImage('Caps', 'ecfccb', '365314'),
    description: 'Brand-ready caps and merch mockups.',
  },
  {
    name: 'T-Shirts',
    slug: 't-shirts',
    image: placeholderImage('T-Shirts', 'fdf2f8', '9d174d'),
    description: 'Custom apparel for events and teams.',
  },
  {
    name: 'Pens',
    slug: 'pens',
    image: placeholderImage('Pens', 'ede9fe', '4c1d95'),
    description: 'Corporate pens and giveaway sets.',
  },
];

export const catalogTabs = [
  { label: 'Visiting Cards', slug: 'visiting-cards' },
  { label: 'Posters', slug: 'posters' },
  { label: 'Caps', slug: 'caps' },
  { label: 'T-Shirts', slug: 't-shirts' },
  { label: 'Pens', slug: 'pens' },
];

export const categoryMeta = {
  'visiting-cards': {
    title: 'Visiting Cards',
    subtitle: 'Professional business cards with seller-defined shapes and templates.',
    shortDescription: 'Browse shapes, finishes, and templates added by your sellers.',
    heroImage: '/assets/categories/visiting-cards-hero.svg',
  },
  posters: {
    title: 'Posters',
    subtitle: 'Large-format poster printing for events, launches, and promotions.',
    shortDescription: 'Explore poster shapes, layouts, and template sets.',
    heroImage: placeholderImage('Poster Hero', 'fef3c7', '92400e'),
  },
  caps: {
    title: 'Caps',
    subtitle: 'Merch-style cap mockups and print-ready templates.',
    shortDescription: 'Showcase cap shapes and seller-uploaded artwork quickly.',
    heroImage: placeholderImage('Caps Hero', 'ecfccb', '365314'),
  },
  't-shirts': {
    title: 'T-Shirts',
    subtitle: 'Apparel layouts for branded tees and merch drops.',
    shortDescription: 'Choose a shirt shape, then browse matching templates.',
    heroImage: placeholderImage('T-Shirts Hero', 'fdf2f8', '9d174d'),
  },
  pens: {
    title: 'Pens',
    subtitle: 'Bulk gifting and corporate pen mockups.',
    shortDescription: 'Compare pen variants and seller-ready templates.',
    heroImage: placeholderImage('Pens Hero', 'ede9fe', '4c1d95'),
  },
};

export function getCategoryMeta(slug) {
  return (
    categoryMeta[slug] || {
      title: 'Print Products',
      subtitle: 'Seller-defined products and templates.',
      shortDescription: 'Browse the category, shapes, and templates added by sellers.',
      heroImage: placeholderImage('Print Products'),
    }
  );
}

export function getFeaturedCategoryCard(slug) {
  return featuredCategories.find((category) => category.slug === slug) || featuredCategories[0];
}

function makePricingTiers(basePrice) {
  const prices = [100, 250, 500].map((quantity, index) => {
    const multiplier = index === 0 ? 1 : index === 1 ? 2.25 : 4.25;
    return {
      id: `tier-${quantity}-${basePrice}`,
      quantity,
      price: Number((basePrice * multiplier).toFixed(2)),
    };
  });

  return prices;
}

function makeDemoTemplate({ product, shape, title, finish, accent, index }) {
  return {
    id: `${product.id}-template-${index + 1}`,
    productId: product.id,
    shapeId: shape.id,
    name: title,
    thumbnailUrl: placeholderImage(title, accent, '0f172a'),
    previewUrl: placeholderImage(`${title} Preview`, accent, '0f172a'),
    fabricJson: null,
    colorVariants: ['Blue', 'Navy', 'White'],
    sortOrder: index,
    finish: {
      id: `${product.id}-finish-${index + 1}`,
      name: finish,
    },
    shape: {
      id: shape.id,
      name: shape.name,
      slug: shape.slug,
    },
    product: {
      id: product.id,
      title: product.title,
    },
  };
}

function makeDemoProduct({
  categorySlug,
  categoryName,
  shape,
  sellerName,
  sellerLabel,
  basePrice,
  finish,
  accent,
}) {
  const categoryId = `demo-category-${categorySlug}`;
  const shapeId = `demo-shape-${categorySlug}-${shape.slug}`;
  const productId = `demo-product-${categorySlug}-${shape.slug}`;
  const title = `${shape.name} ${categoryName}`;
  const primaryImage = shape.thumbnail || placeholderImage(title, accent, '0f172a');
  const secondaryImage = placeholderImage(`${title} Mockup`, 'ffffff', accent);
  const product = {
    id: productId,
    title,
    name: title,
    slug: productId,
    description: `${title} demo content so the customer flow feels real before sellers add live inventory.`,
    aiDescription: `Seller placeholder for ${title} with flexible pricing, templates, and editor handoff.`,
    highlights: [
      `Demo ${shape.name.toLowerCase()} layout`,
      'Seller data will appear after this sample entry',
      'Ready for templates, editor, cart, and checkout',
    ],
    specs: [
      'MRP inclusive of GST',
      '100 / 250 / 500 quantity tiers',
      `Sample finish: ${finish}`,
    ],
    basePrice: String(basePrice),
    price: String(basePrice),
    categoryId,
    category: {
      id: categoryId,
      name: categoryName,
      slug: categorySlug,
    },
    shapeId,
    shape: {
      id: shapeId,
      categoryId,
      name: shape.name,
      slug: shape.slug,
      description: shape.description,
      thumbnail: shape.thumbnail,
    },
    sellerId: `demo-seller-${sellerLabel}`,
    seller: {
      id: `demo-seller-${sellerLabel}`,
      name: sellerName,
      email: `${sellerLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'demo'}@example.com`,
      role: 'SELLER',
    },
    thumbnail: primaryImage,
    imageUrl: primaryImage,
    images: [
      {
        id: `${productId}-image-1`,
        url: primaryImage,
        alt: `${title} front view`,
        sortOrder: 0,
      },
      {
        id: `${productId}-image-2`,
        url: secondaryImage,
        alt: `${title} alternate mockup`,
        sortOrder: 1,
      },
    ],
    customizable: true,
    status: 'ACTIVE',
    variants: [
      {
        id: `${productId}-variant-standard`,
        label: 'Standard',
        sku: `${productId}-standard`,
        priceDelta: '0',
        sortOrder: 0,
        isDefault: true,
      },
      {
        id: `${productId}-variant-premium`,
        label: 'Premium',
        sku: `${productId}-premium`,
        priceDelta: '50',
        sortOrder: 1,
        isDefault: false,
      },
    ],
    pricingTiers: makePricingTiers(basePrice).map((tier) => ({
      id: `${productId}-${tier.id}`,
      quantity: tier.quantity,
      price: String(tier.price),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })),
  };

  const templateConfigs = [
    {
      title: `${shape.name} ${finish}`,
      finish,
      accent,
    },
    {
      title: `${shape.name} Minimal`,
      finish: finish === 'Glossy' ? 'Matte' : 'Glossy',
      accent: 'f8fafc',
    },
  ];

  product.templates = templateConfigs.map((template, index) =>
    makeDemoTemplate({
      product,
      shape,
      title: template.title,
      finish: template.finish,
      accent: template.accent,
      index,
    }),
  );

  return product;
}

function makeDemoCategory({ categorySlug, categoryName, heroImage, shapes }) {
  return {
    title: categoryName,
    subtitle: `Seller-defined ${categoryName.toLowerCase()} with demo content first, then live seller entries.`,
    shortDescription: `Explore sample ${categoryName.toLowerCase()} cards while the seller catalog fills in.`,
    heroImage,
    shapes: shapes.map((shape, index) => {
      const shapeId = `demo-shape-${categorySlug}-${shape.slug}`;
      const shapeThumbnail = shape.thumbnail || placeholderImage(shape.name, shape.accent, '0f172a');
      const product = makeDemoProduct({
        categorySlug,
        categoryName,
        shape: {
          id: shapeId,
          name: shape.name,
          slug: shape.slug,
          description: shape.description,
          thumbnail: shapeThumbnail,
        },
        sellerName: shape.sellerName,
        sellerLabel: shape.sellerLabel || shape.sellerName,
        basePrice: shape.basePrice,
        finish: shape.finish,
        accent: shape.accent,
      });

      return {
        id: shapeId,
        categoryId: `demo-category-${categorySlug}`,
        name: shape.name,
        slug: shape.slug,
        description: shape.description,
        thumbnail: shapeThumbnail,
        sortOrder: index,
        createdById: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        category: {
          id: `demo-category-${categorySlug}`,
          name: categoryName,
          slug: categorySlug,
        },
        products: [product],
      };
    }),
  };
}

const demoCatalogByCategory = {
  'visiting-cards': makeDemoCategory({
    categorySlug: 'visiting-cards',
    categoryName: 'Visiting Cards',
    heroImage: '/assets/categories/visiting-cards-hero.svg',
    shapes: [
      {
        slug: 'standard',
        name: 'Standard',
        description: 'Classic business-card proportions.',
        sellerName: 'Demo Print Studio',
        basePrice: 200,
        finish: 'Glossy',
        accent: 'eff6ff',
        thumbnail: '/assets/categories/visiting-cards-standard.svg',
      },
      {
        slug: 'rounded-corner',
        name: 'Rounded Corner',
        description: 'Soft edges with a premium feel.',
        sellerName: 'Corner Craft Prints',
        basePrice: 240,
        finish: 'Matte',
        accent: 'fef3c7',
        thumbnail: '/assets/categories/visiting-cards-rounded.svg',
      },
    ],
  }),
  posters: makeDemoCategory({
    categorySlug: 'posters',
    categoryName: 'Posters',
    heroImage: placeholderImage('Poster Demo', 'fef3c7', '92400e'),
    shapes: [
      {
        slug: 'launch-poster',
        name: 'Launch Poster',
        description: 'Bold promotional layouts for events.',
        sellerName: 'Event Banner Co.',
        basePrice: 499,
        finish: 'Glossy',
        accent: 'fff7ed',
      },
      {
        slug: 'retail-poster',
        name: 'Retail Poster',
        description: 'Storefront-friendly poster mockups.',
        sellerName: 'Retail Print Lab',
        basePrice: 549,
        finish: 'Matte',
        accent: 'e0f2fe',
      },
    ],
  }),
  caps: makeDemoCategory({
    categorySlug: 'caps',
    categoryName: 'Caps',
    heroImage: placeholderImage('Caps Demo', 'ecfccb', '365314'),
    shapes: [
      // Loved by our customers
      {
        slug: 'printed-caps',
        name: 'Printed Caps',
        description: 'Same Day Delivery - Mumbai',
        sellerName: 'Vista Vendor',
        basePrice: 210,
        finish: 'Cotton',
        accent: 'ecfccb',
      },
      {
        slug: 'embroidered-caps',
        name: 'Embroidered Caps',
        description: 'Premium stitched logo caps.',
        sellerName: 'Thread Studio',
        basePrice: 210,
        finish: 'Premium',
        accent: 'ecfccb',
      },
      {
        slug: 'cotton-caps',
        name: 'Cotton Caps',
        description: 'Breathable everyday cotton fit.',
        sellerName: 'Headwear House',
        basePrice: 215,
        finish: 'Cotton',
        accent: 'ecfccb',
      },
      {
        slug: 'embroidered-denim-caps',
        name: 'Embroidered Denim Caps',
        description: 'Rugged denim look with embroidery.',
        sellerName: 'Thread Studio',
        basePrice: 290,
        finish: 'Denim',
        accent: 'ecfccb',
      },
      {
        slug: 'puma-caps',
        name: 'Puma Caps',
        description: 'Branded premium athletic headwear.',
        sellerName: 'Brand Station',
        basePrice: 910,
        finish: 'Premium',
        accent: 'ecfccb',
      },
      {
        slug: 'cotton-caps-three-colors',
        name: 'Cotton Caps - Three Colors',
        description: 'Tri-color premium cotton design.',
        sellerName: 'Headwear House',
        basePrice: 235,
        finish: 'Cotton',
        accent: 'ecfccb',
      },
      // Explore more Caps
      {
        slug: 'promotional-plain-caps',
        name: 'Promotional Plain Caps',
        description: 'Minimum quantity 100.',
        sellerName: 'Merch Deck',
        basePrice: 65,
        finish: 'Standard',
        accent: 'ecfccb',
      },
      {
        slug: 'promotional-dual-color-caps',
        name: 'Promotional Dual Color Caps',
        description: 'Minimum quantity 100.',
        sellerName: 'Merch Deck',
        basePrice: 75,
        finish: 'Standard',
        accent: 'ecfccb',
      },
      {
        slug: 'promotional-multi-color-caps',
        name: 'Promotional Multi Color Caps',
        description: 'Minimum quantity 100.',
        sellerName: 'Merch Deck',
        basePrice: 75,
        finish: 'Standard',
        accent: 'ecfccb',
      },
      {
        slug: 'woodland-caps',
        name: 'Woodland Caps',
        description: 'Outdoor adventure caps.',
        sellerName: 'Brand Station',
        basePrice: 1050,
        finish: 'Premium',
        accent: 'ecfccb',
      },
      {
        slug: 'classic-caps',
        name: 'Classic Caps',
        description: 'Everyday traditional fit.',
        sellerName: 'Headwear House',
        basePrice: 275,
        finish: 'Cotton',
        accent: 'ecfccb',
      },
      {
        slug: 'sports-caps',
        name: 'Sports Caps',
        description: 'Lightweight performance caps.',
        sellerName: 'Athletic Print Lab',
        basePrice: 310,
        finish: 'Polyester',
        accent: 'ecfccb',
      },
      {
        slug: 'mesh-caps',
        name: 'Mesh Caps',
        description: 'Breathable mesh back trucker style.',
        sellerName: 'Merch Deck',
        basePrice: 210,
        finish: 'Mesh',
        accent: 'ecfccb',
      },
      {
        slug: 'polyester-caps',
        name: 'Polyester Caps',
        description: 'Durable synthetic performance.',
        sellerName: 'Headwear House',
        basePrice: 275,
        finish: 'Polyester',
        accent: 'ecfccb',
      },
      {
        slug: 'triple-dot-cotton-caps',
        name: 'Triple Dot Cotton Caps',
        description: 'Stylish cotton caps with dot details.',
        sellerName: 'Thread Studio',
        basePrice: 550,
        finish: 'Cotton',
        accent: 'ecfccb',
      },
      {
        slug: 'triple-dot-polyester-caps',
        name: 'Triple Dot Polyester Caps',
        description: 'Performance caps with dot patterns.',
        sellerName: 'Thread Studio',
        basePrice: 550,
        finish: 'Polyester',
        accent: 'ecfccb',
      },
      {
        slug: 'beanies-caps',
        name: 'Beanies Caps',
        description: 'Warm winter beanies.',
        sellerName: 'Headwear House',
        basePrice: 290,
        finish: 'Wool',
        accent: 'ecfccb',
      },
    ],
  }),
  't-shirts': makeDemoCategory({
    categorySlug: 't-shirts',
    categoryName: 'T-Shirts',
    heroImage: placeholderImage('T-Shirts Demo', 'fdf2f8', '9d174d'),
    shapes: [
      {
        slug: 'crew-neck',
        name: 'Crew Neck',
        description: 'A clean everyday apparel mockup.',
        sellerName: 'Thread Studio',
        basePrice: 399,
        finish: 'Cotton',
        accent: 'fdf2f8',
      },
      {
        slug: 'oversized-fit',
        name: 'Oversized Fit',
        description: 'Relaxed merch style for drops.',
        sellerName: 'Apparel Works',
        basePrice: 449,
        finish: 'Premium',
        accent: 'ede9fe',
      },
    ],
  }),
  pens: makeDemoCategory({
    categorySlug: 'pens',
    categoryName: 'Pens',
    heroImage: placeholderImage('Pens Demo', 'ede9fe', '4c1d95'),
    shapes: [
      {
        slug: 'metal-pen',
        name: 'Metal Pen',
        description: 'Executive gifting style pen mockups.',
        sellerName: 'Office Ink',
        basePrice: 129,
        finish: 'Glossy',
        accent: 'ede9fe',
      },
      {
        slug: 'gift-pen',
        name: 'Gift Pen',
        description: 'Premium presentation for corporate giveaways.',
        sellerName: 'Brand Station',
        basePrice: 159,
        finish: 'Premium',
        accent: 'fef3c7',
      },
    ],
  }),
};

function mergeByKey(primaryItems = [], secondaryItems = [], key = 'id') {
  const seen = new Set();

  return [...primaryItems, ...secondaryItems].filter((item) => {
    const value = item?.[key];
    if (!value || seen.has(value)) {
      return false;
    }

    seen.add(value);
    return true;
  });
}

export function getDemoShapesByCategory(categorySlug) {
  return demoCatalogByCategory[categorySlug]?.shapes || [];
}

export function getDemoShapeBySlug(categorySlug, shapeSlug) {
  return getDemoShapesByCategory(categorySlug).find((shape) => shape.slug === shapeSlug) || null;
}

export function getDemoProductsByCategory(categorySlug) {
  return getDemoShapesByCategory(categorySlug).flatMap((shape) => shape.products || []);
}

export function getDemoProductsByShape(categorySlug, shapeSlug) {
  return (getDemoShapeBySlug(categorySlug, shapeSlug)?.products || []).slice();
}

export function getDemoProductById(productId) {
  return Object.values(demoCatalogByCategory)
    .flatMap((category) => category.shapes || [])
    .flatMap((shape) => shape.products || [])
    .find((product) => product.id === productId) || null;
}

export function getDemoTemplatesByProductId(productId) {
  const product = getDemoProductById(productId);
  return product?.templates || [];
}

export function mergeCatalogItems(primaryItems, secondaryItems, key = 'id') {
  return mergeByKey(primaryItems, secondaryItems, key);
}

export function mergeShapes(primaryShapes = [], secondaryShapes = []) {
  const merged = primaryShapes.map((shape) => ({
    ...shape,
    products: mergeCatalogItems(shape.products || [], [], 'id'),
  }));
  const indexBySlug = new Map(merged.map((shape, index) => [shape.slug, index]));

  secondaryShapes.forEach((shape) => {
    const existingIndex = indexBySlug.get(shape.slug);

    if (existingIndex != null) {
      const existing = merged[existingIndex];
      merged[existingIndex] = {
        ...existing,
        ...shape,
        products: mergeCatalogItems(existing.products || [], shape.products || [], 'id'),
      };
      return;
    }

    const nextShape = {
      ...shape,
      products: mergeCatalogItems([], shape.products || [], 'id'),
    };
    indexBySlug.set(shape.slug, merged.length);
    merged.push(nextShape);
  });

  return merged;
}
