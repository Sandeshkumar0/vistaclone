const genericTemplateImage = (label, background = 'f8fafc', textColor = '1f2937') =>
  `https://placehold.co/960x640/${background}/${textColor}?text=${encodeURIComponent(label)}`;

export const catalogNavigation = [
  { label: 'View All', slug: '', href: '/products' },
  { label: 'Visiting Cards', slug: 'visiting-cards', href: '/products?category=visiting-cards' },
  {
    label: 'Stationery, Letterheads & Notebooks',
    slug: 'stationery-letterheads-notebooks',
    href: '/products?category=stationery-letterheads-notebooks',
  },
  { label: 'Stamps and Ink', slug: 'stamps-and-ink', href: '/products?category=stamps-and-ink' },
  {
    label: 'Signs, Posters & Marketing Materials',
    slug: 'signs-posters-marketing-materials',
    href: '/products?category=signs-posters-marketing-materials',
  },
  {
    label: 'Labels, Stickers & Packaging',
    slug: 'labels-stickers-packaging',
    href: '/products?category=labels-stickers-packaging',
  },
  { label: 'Clothing, Caps & Bags', slug: 'clothing-caps-bags', href: '/products?category=clothing-caps-bags' },
  { label: 'Mugs, Albums & Gifts', slug: 'mugs-albums-gifts', href: '/products?category=mugs-albums-gifts' },
  { label: 'Personalised Pens', slug: 'personalised-pens', href: '/products?category=personalised-pens' },
  { label: 'Drinkware', slug: 'drinkware', href: '/products?category=drinkware' },
  { label: 'Custom Polo T-shirts', slug: 'custom-polo-tshirts', href: '/products?category=custom-polo-tshirts' },
  { label: 'Custom T-shirts', slug: 'custom-tshirts', href: '/products?category=custom-tshirts' },
  {
    label: 'Invitations & Announcements',
    slug: 'invitations-announcements',
    href: '/products?category=invitations-announcements',
  },
  { label: 'Weddings', slug: 'weddings', href: '/products?category=weddings' },
];

export const categorySpotlights = [
  {
    title: 'Visiting Cards',
    slug: 'visiting-cards',
    href: '/products?category=visiting-cards',
    description: 'Paper stocks, rounded corners, foil, matte, and glossy finishes.',
    image: genericTemplateImage('Visiting Cards'),
    accent: 'from-sky-100 to-white',
  },
  {
    title: 'Invitations',
    slug: 'invitations-announcements',
    href: '/products?category=invitations-announcements',
    description: 'Wedding, floral, minimal, gatefold, and save-the-date styles.',
    image: genericTemplateImage('Invitation Cards', 'fdf2f8', '9d174d'),
    accent: 'from-rose-100 to-white',
  },
  {
    title: 'Caps & Bags',
    slug: 'clothing-caps-bags',
    href: '/products?category=clothing-caps-bags',
    description: 'Printed caps, tote bags, and merch-ready apparel for teams.',
    image: genericTemplateImage('Caps & Bags', 'ecfccb', '365314'),
    accent: 'from-lime-100 to-white',
  },
  {
    title: 'Personalised Pens',
    slug: 'personalised-pens',
    href: '/products?category=personalised-pens',
    description: 'Executive pens, bulk packs, and premium gift-ready writing tools.',
    image: genericTemplateImage('Personalised Pens', 'ede9fe', '4c1d95'),
    accent: 'from-violet-100 to-white',
  },
  {
    title: 'Mugs & Gifts',
    slug: 'mugs-albums-gifts',
    href: '/products?category=mugs-albums-gifts',
    description: 'Photo mugs, albums, notebooks, and keepsake gifts.',
    image: genericTemplateImage('Mugs & Gifts', 'fef3c7', '92400e'),
    accent: 'from-amber-100 to-white',
  },
  {
    title: 'Posters & Banners',
    slug: 'signs-posters-marketing-materials',
    href: '/products?category=signs-posters-marketing-materials',
    description: 'Marketing prints, event banners, and larger-format display work.',
    image: genericTemplateImage('Posters & Banners', 'e0f2fe', '0c4a6e'),
    accent: 'from-cyan-100 to-white',
  },
];

const invitationTemplates = [
  { title: 'Minimal Invite', subtitle: 'Soft white, clean typography', image: genericTemplateImage('Minimal Invite', 'f8fafc', '0f172a') },
  { title: 'Floral Invite', subtitle: 'Warm blooms and elegant flow', image: genericTemplateImage('Floral Invite', 'fdf2f8', '9d174d') },
  { title: 'Gatefold Invite', subtitle: 'Two-panel reveal with premium feel', image: genericTemplateImage('Gatefold Invite', 'e0f2fe', '1e3a8a') },
  { title: 'Foil Invite', subtitle: 'Gold foil accents and a darker base', image: genericTemplateImage('Foil Invite', '111827', 'fde68a') },
  { title: 'Save the Date', subtitle: 'Event card with date-forward layout', image: genericTemplateImage('Save the Date', 'eff6ff', '1d4ed8') },
  { title: 'Square Invite', subtitle: 'Compact square format for a modern look', image: genericTemplateImage('Square Invite', 'fef3c7', '92400e') },
];

const visitingCardTemplates = [
  { title: 'Glossy', subtitle: 'Brilliant colour and a smooth sheen', image: genericTemplateImage('Glossy Visiting Card', 'eff6ff', '1d4ed8') },
  { title: 'Matte', subtitle: 'Soft-touch and understated finish', image: genericTemplateImage('Matte Visiting Card', 'f8fafc', '0f172a') },
  { title: 'Rounded Corner', subtitle: 'Friendly shape with a premium edge', image: genericTemplateImage('Rounded Corner', 'fef3c7', '92400e') },
  { title: 'Foil Accent', subtitle: 'Highlight logos and headlines', image: genericTemplateImage('Foil Accent', '111827', 'f59e0b') },
  { title: 'Premium Plus', subtitle: 'Heavier stock with rich contrast', image: genericTemplateImage('Premium Plus', 'f4f0ff', '4c1d95') },
  { title: 'Transparent', subtitle: 'A standout modern variation', image: genericTemplateImage('Transparent', 'dbeafe', '0f172a') },
];

const merchTemplates = [
  { title: 'Printed Cap', subtitle: 'Classic merch-ready cap', image: genericTemplateImage('Printed Cap', 'f8fafc', '0f172a') },
  { title: 'Canvas Tote', subtitle: 'Everyday carry with brand printing', image: genericTemplateImage('Canvas Tote', 'ecfccb', '365314') },
  { title: 'Premium Tee', subtitle: 'Soft apparel for bold artwork', image: genericTemplateImage('Premium Tee', 'fdf2f8', '9d174d') },
  { title: 'Hoodie', subtitle: 'Warm and oversized merch style', image: genericTemplateImage('Hoodie', 'e0f2fe', '1e3a8a') },
  { title: 'Crew Neck', subtitle: 'Balanced fit for teams and events', image: genericTemplateImage('Crew Neck', 'eff6ff', '0c4a6e') },
  { title: 'Team Bag', subtitle: 'Reusable bag with crisp print', image: genericTemplateImage('Team Bag', 'fef3c7', '92400e') },
];

const penTemplates = [
  { title: 'Metal Pen', subtitle: 'Premium executive finish', image: genericTemplateImage('Metal Pen', '111827', 'f9fafb') },
  { title: 'Bulk Pack', subtitle: 'Affordable for events and giveaways', image: genericTemplateImage('Bulk Pack', 'e0f2fe', '1d4ed8') },
  { title: 'Gift Pen', subtitle: 'Gift-ready presentation', image: genericTemplateImage('Gift Pen', 'ede9fe', '4c1d95') },
  { title: 'Stylus Pen', subtitle: 'Functional and modern', image: genericTemplateImage('Stylus Pen', 'f8fafc', '334155') },
  { title: 'Eco Pen', subtitle: 'A lighter, eco-minded feel', image: genericTemplateImage('Eco Pen', 'ecfccb', '365314') },
  { title: 'Signature Pen', subtitle: 'A polished office classic', image: genericTemplateImage('Signature Pen', 'fef3c7', '92400e') },
];

const defaultTemplates = [
  { title: 'Quick Start', subtitle: 'A flexible starter layout', image: genericTemplateImage('Quick Start') },
  { title: 'Modern Grid', subtitle: 'Balanced layout for fast browsing', image: genericTemplateImage('Modern Grid', 'f8fafc', '334155') },
  { title: 'Elegant Frame', subtitle: 'Subtle borders and premium spacing', image: genericTemplateImage('Elegant Frame', 'eff6ff', '1d4ed8') },
  { title: 'Bold Accent', subtitle: 'For energetic layouts and offers', image: genericTemplateImage('Bold Accent', 'fef3c7', '92400e') },
];

const commonFaq = [
  { q: 'How do I start designing?', a: 'Choose a product, open the editor, add text or a sample image, and save your draft.' },
  { q: 'Can I upload my own artwork?', a: 'Yes. The editor already supports image uploads and will later plug into seller uploads.' },
  { q: 'Can I save and return later?', a: 'Yes. Designs are saved locally and on the backend where available.' },
  { q: 'Do you support multiple product styles?', a: 'Yes. Categories and product groups are ready for invitation cards, merch, pens, mugs, and more.' },
  { q: 'What happens next?', a: 'Week 2 focuses on richer editor control and saved-design flows.' },
];

export const homepageBrowseGroups = [
  {
    title: 'Business Essentials',
    href: '/products?category=cards',
    items: ['Visiting Cards', 'Stationery, Letterheads & Notebooks', 'Stamps and Ink', 'Labels, Stickers & Packaging', 'Office Supplies'],
  },
  {
    title: 'Love your new look',
    href: '/products?category=apparel',
    items: ['Clothing, Caps & Bags', 'Custom Polo T-shirts', 'Printed T-Shirts', 'Custom Office Shirts', 'Bags'],
  },
  {
    title: 'Made by You',
    href: '/products?category=personalised-pens',
    items: ['Photo Albums', 'Personalised Pens', 'Magnets', 'Notebooks & Diaries', 'Calendars'],
  },
  {
    title: 'Home & Gifts',
    href: '/products?category=mugs-albums-gifts',
    items: ['Mugs, Albums & Gifts', 'Drinkware', 'Mugs', 'Gift Hampers'],
  },
  {
    title: 'Design & Logo',
    href: '/products',
    items: ['Design Services', 'Logo Maker', 'QR Code Generator', 'Ideas and Advice'],
  },
  {
    title: 'Looking for more?',
    href: '/products?category=invitations-announcements',
    items: ['Technology', 'Invitations & Announcements', 'Weddings', 'Passport Size Photographs'],
  },
];

export const paperTextureCards = [
  {
    title: 'Glossy',
    subtitle: 'Same Day Delivery - Mumbai, Bengaluru & Hyderabad',
    rating: '4.7 (115)',
    price: 'From ₹200.00',
    unitPrice: '₹2.00 each / 100 units',
    image: genericTemplateImage('Glossy', 'eff6ff', '1d4ed8'),
  },
  {
    title: 'Matte',
    subtitle: 'Same Day Delivery - Mumbai, Bengaluru & Hyderabad',
    rating: '4.5 (163)',
    price: 'From ₹200.00',
    unitPrice: '₹2.00 each / 100 units',
    image: genericTemplateImage('Matte', 'f8fafc', '0f172a'),
  },
  {
    title: 'Non-Tearable',
    subtitle: 'Durable and weather-safe finish',
    rating: '4.4 (41)',
    price: 'From ₹370.00',
    unitPrice: '₹3.70 each / 100 units',
    image: genericTemplateImage('Non-Tearable', 'dbeafe', '1d4ed8'),
  },
  {
    title: 'Spot UV',
    subtitle: 'Premium accent finish for logos',
    rating: '4.2 (89)',
    price: 'From ₹590.00',
    unitPrice: '₹5.90 each / 100 units',
    image: genericTemplateImage('Spot UV', 'ede9fe', '4c1d95'),
  },
  {
    title: 'Raised Foil Visiting Cards',
    subtitle: 'Premium tactile detail',
    rating: '4.3 (103)',
    price: 'From ₹900.00',
    unitPrice: '₹9.00 each / 100 units',
    image: genericTemplateImage('Raised Foil', 'fef3c7', '92400e'),
  },
  {
    title: 'Premium Plus Glossy',
    subtitle: 'Heavier stock, vivid output',
    rating: '4.3 (103)',
    price: 'From ₹290.00',
    unitPrice: '₹2.90 each / 100 units',
    image: genericTemplateImage('Premium Plus', 'fdf2f8', '9d174d'),
  },
];

export const shapeCards = [
  {
    title: 'Standard',
    subtitle: 'Classic business card proportions',
    rating: '4.6 (1236)',
    price: 'From ₹200.00',
    unitPrice: '₹2.00 each / 100 units',
    image: '/assets/categories/visiting-cards-standard.svg',
  },
  {
    title: 'Classic',
    subtitle: 'A timeless layout for brands',
    rating: '4.5 (199)',
    price: 'From ₹230.00',
    unitPrice: '₹2.30 each / 100 units',
    image: genericTemplateImage('Classic', 'fdf2f8', 'be185d'),
  },
  {
    title: 'Rounded Corner',
    subtitle: 'Soft edges for a modern feel',
    rating: '4.6 (450)',
    price: 'From ₹250.00',
    unitPrice: '₹2.50 each / 100 units',
    image: '/assets/categories/visiting-cards-rounded.svg',
  },
  {
    title: 'Square Visiting Cards',
    subtitle: 'Compact format with presence',
    rating: '4.6 (61)',
    price: 'From ₹250.00',
    unitPrice: '₹2.50 each / 100 units',
    image: genericTemplateImage('Square Cards', 'ecfccb', '365314'),
  },
  {
    title: 'Leaf Visiting Cards',
    subtitle: 'Creative shape-led format',
    rating: '4.7 (47)',
    price: 'From ₹270.00',
    unitPrice: '₹2.70 each / 100 units',
    image: genericTemplateImage('Leaf Cards', 'fdf2f8', '9d174d'),
  },
  {
    title: 'Oval Visiting Cards',
    subtitle: 'A softer standout silhouette',
    rating: '4.7 (15)',
    price: 'From ₹270.00',
    unitPrice: '₹2.70 each / 100 units',
    image: genericTemplateImage('Oval Cards', 'fff7ed', '9a3412'),
  },
  {
    title: 'Circle Visiting Cards',
    subtitle: 'Distinctive round presentation',
    rating: '4.3 (18)',
    price: 'From ₹270.00',
    unitPrice: '₹2.70 each / 100 units',
    image: genericTemplateImage('Circle Cards', 'f8fafc', '0f172a'),
  },
];

export const visitingCardTemplatesPreview = [
  {
    title: 'Template One',
    subtitle: 'Balanced layout with clear branding',
    image: genericTemplateImage('Template One', 'eff6ff', '1d4ed8'),
  },
  {
    title: 'Template Two',
    subtitle: 'Minimal dark card with elegant spacing',
    image: genericTemplateImage('Template Two', '111827', 'fde68a'),
  },
  {
    title: 'Template Three',
    subtitle: 'Modern accent bar and strong hierarchy',
    image: genericTemplateImage('Template Three', 'f8fafc', 'ef4444'),
  },
  {
    title: 'Template Four',
    subtitle: 'Geometric, brand-forward composition',
    image: genericTemplateImage('Template Four', 'e0f2fe', '334155'),
  },
];

export const productExperienceMap = {
  cards: {
    label: 'Visiting Cards',
    title: 'Standard Visiting Cards',
    description:
      'Personalized cards with a professional look and a fast path into templates, specifications, and reviews.',
    rating: '4.6',
    reviewCount: 1236,
    price: '₹200.00',
    unitPrice: '₹2.00 each / 100 units',
    delivery: '24 April',
    deliveryNote: 'FREE',
    heroImage: '/assets/categories/visiting-cards-hero.svg',
    backImage: '/assets/categories/visiting-cards-rounded.svg',
    highlights: [
      '4000+ design options available',
      'Standard glossy or matte paper included',
      'Same day delivery available on select pin codes',
      'Choose a template and continue to the editor',
    ],
    specs: ['90 x 50 mm', 'Glossy, matte and premium options', 'Single or double-sided print'],
    optionGroups: [
      { label: 'Delivery Speed', items: ['Standard', 'Same Day Delivery - Mumbai, Bengaluru, Hyderabad & Kolkata'] },
      { label: 'Corners', items: ['Standard', 'Rounded'] },
      { label: 'Quantity', items: ['100', '250', '500', '1000'] },
    ],
    relatedProducts: [
      { title: 'Rounded Corner Visiting Cards', price: 'From ₹250.00', unit: '₹2.50 each / 100 units', image: genericTemplateImage('Rounded Corner Visiting Cards', 'f7f2ec', '2f2f2f') },
      { title: 'Classic Visiting Cards', price: 'From ₹230.00', unit: '₹2.30 each / 100 units', image: genericTemplateImage('Classic Visiting Cards', 'fef2f2', '991b1b') },
      { title: 'Matte Visiting Cards', price: 'From ₹200.00', unit: '₹2.00 each / 100 units', image: genericTemplateImage('Matte Visiting Cards', 'f8fafc', '334155') },
      { title: 'Leaf Visiting Cards', price: 'From ₹270.00', unit: '₹2.70 each / 100 units', image: genericTemplateImage('Leaf Visiting Cards', 'fdf2f8', '9d174d') },
      { title: 'QR Code Visiting Cards', price: 'From ₹200.00', unit: '₹2.00 each / 100 units', image: genericTemplateImage('QR Cards', 'e0f2fe', '0c4a6e') },
      { title: 'Glossy Visiting Cards', price: 'From ₹200.00', unit: '₹2.00 each / 100 units', image: genericTemplateImage('Glossy Visiting Cards', 'eff6ff', '1d4ed8') },
    ],
    designTemplates: visitingCardTemplatesPreview,
    faq: commonFaq,
    reviews: [
      { name: 'Anand C.', date: '20 Apr 2026', rating: 5, text: 'Very superb experience. On time delivery and excellent work.' },
      { name: 'Venugopal R.', date: '21 Apr 2026', rating: 5, text: 'The visiting cards are really well made and add stature to my position.' },
    ],
  },
  'large-format': {
    label: 'Large Format',
    title: 'Poster and Banner Prints',
    description: 'Bold prints for launches, events, and promotions with a clear spec and pricing story.',
    rating: '4.5',
    reviewCount: 248,
    price: '₹1,499.00',
    unitPrice: 'From ₹1,499 each',
    delivery: '24 April',
    deliveryNote: 'FREE',
    heroImage: genericTemplateImage('Poster and Banner Prints', '2b4b57', 'ffffff'),
    backImage: genericTemplateImage('Banner Back', 'edf2f2', '2b4b57'),
    highlights: ['Poster sizes for promotions', 'Banner-friendly print surfaces', 'Easy upload and reorder flow'],
    specs: ['A2, A1 and banner formats', 'High-contrast print support', 'Indoor and outdoor use'],
    optionGroups: [
      { label: 'Format', items: ['Poster', 'Banner', 'Standee', 'Large sign'] },
      { label: 'Finish', items: ['Matte', 'Glossy', 'Weather-safe'] },
      { label: 'Size', items: ['A2', 'A1', '6 x 2 ft', 'Custom'] },
    ],
    relatedProducts: [
      { title: 'Poster', price: 'From ₹1,499.00', unit: 'Promo ready', image: genericTemplateImage('Poster', 'f2ede4', '3d3d3d') },
      { title: 'Banner', price: 'From ₹2,499.00', unit: 'Event ready', image: genericTemplateImage('Banner', 'edf2f2', '2b4b57') },
      { title: 'Display Sign', price: 'From ₹1,899.00', unit: 'Retail ready', image: genericTemplateImage('Display Sign', 'dbeafe', '1e3a8a') },
      { title: 'Window Poster', price: 'From ₹1,299.00', unit: 'Storefront ready', image: genericTemplateImage('Window Poster', 'f8fafc', '0f172a') },
      { title: 'Roll-up Banner', price: 'From ₹2,999.00', unit: 'Portable', image: genericTemplateImage('Roll-up Banner', 'fdf2f8', '9d174d') },
      { title: 'Backdrop Banner', price: 'From ₹3,499.00', unit: 'Stage-ready', image: genericTemplateImage('Backdrop Banner', '111827', 'f3f4f6') },
    ],
    designTemplates: [
      { title: 'Launch Poster', subtitle: 'Campaign-friendly visual hierarchy', image: genericTemplateImage('Launch Poster', 'fef3c7', '92400e') },
      { title: 'Event Banner', subtitle: 'Wide layout for big headlines', image: genericTemplateImage('Event Banner', 'e0f2fe', '0c4a6e') },
      { title: 'Retail Sign', subtitle: 'Attention-grabbing display board', image: genericTemplateImage('Retail Sign', 'ecfccb', '365314') },
      { title: 'Trade Show Wall', subtitle: 'Large format booth backdrop', image: genericTemplateImage('Trade Show Wall', 'f4f0f7', '4c1d95') },
    ],
    faq: commonFaq,
    reviews: [
      { name: 'Mansi D.', date: '19 Apr 2026', rating: 5, text: 'Great poster quality and smooth ordering.' },
      { name: 'Arjun P.', date: '18 Apr 2026', rating: 4, text: 'Useful for event planning and quick promotions.' },
    ],
  },
  apparel: {
    label: 'Apparel',
    title: 'Custom T-Shirts and Merch',
    description: 'Soft merchandise options for teams, drops, and branded campaigns.',
    rating: '4.4',
    reviewCount: 418,
    price: '₹1,199.00',
    unitPrice: 'From ₹1,199 each',
    delivery: '24 April',
    deliveryNote: 'FREE',
    heroImage: genericTemplateImage('Custom T-Shirts', '4b355c', 'ffffff'),
    backImage: genericTemplateImage('Merch Back', 'f4f0f7', '4b355c'),
    highlights: ['Cap, tee and tote bag ready layouts', 'Bulk ordering story', 'Designed for teams and events'],
    specs: ['Multiple garment types', 'Front and back print areas', 'Bulk and gift-ready options'],
    optionGroups: [
      { label: 'Item', items: ['T-shirt', 'Cap', 'Tote bag', 'Hoodie'] },
      { label: 'Fit', items: ['S', 'M', 'L', 'XL'] },
      { label: 'Print Area', items: ['Front', 'Back', 'Left chest', 'Full front'] },
    ],
    relatedProducts: [
      { title: 'Printed T-Shirt', price: 'From ₹1,199.00', unit: 'Soft cotton', image: genericTemplateImage('Printed T-Shirt', 'f4f0f7', '4b355c') },
      { title: 'Custom Polo T-shirts', price: 'From ₹1,399.00', unit: 'Team wear', image: genericTemplateImage('Polo T-shirt', 'dbeafe', '1e3a8a') },
      { title: 'Canvas Tote', price: 'From ₹399.00', unit: 'Everyday carry', image: genericTemplateImage('Canvas Tote', 'ecfccb', '365314') },
      { title: 'Printed Cap', price: 'From ₹499.00', unit: 'Merch-ready', image: genericTemplateImage('Printed Cap', 'fef3c7', '92400e') },
      { title: 'Crew Neck Tee', price: 'From ₹999.00', unit: 'Balanced fit', image: genericTemplateImage('Crew Neck Tee', 'eff6ff', '1d4ed8') },
      { title: 'Hoodie', price: 'From ₹1,699.00', unit: 'Warm and premium', image: genericTemplateImage('Hoodie', '111827', 'f3f4f6') },
    ],
    designTemplates: [
      { title: 'Team Tee', subtitle: 'Bold artwork with clean placement', image: genericTemplateImage('Team Tee', 'fdf2f8', '9d174d') },
      { title: 'Brand Hoodie', subtitle: 'Premium fit for merch drops', image: genericTemplateImage('Brand Hoodie', '1e3a8a', 'ffffff') },
      { title: 'Carry Tote', subtitle: 'Simple logo placement for daily use', image: genericTemplateImage('Carry Tote', 'ecfccb', '365314') },
      { title: 'Promo Cap', subtitle: 'Compact print with strong contrast', image: genericTemplateImage('Promo Cap', 'fef3c7', '92400e') },
    ],
    faq: commonFaq,
    reviews: [
      { name: 'Riya A.', date: '17 Apr 2026', rating: 5, text: 'Neat merch options and easy to compare.' },
      { name: 'Sahil M.', date: '16 Apr 2026', rating: 4, text: 'Good for team apparel ideas.' },
    ],
  },
};

export function getProductExperience(categorySlug) {
  return productExperienceMap[categorySlug] || productExperienceMap.cards;
}

export function getHomepageSections() {
  return {
    browseGroups: homepageBrowseGroups,
    textures: paperTextureCards,
    shapes: shapeCards,
    templates: visitingCardTemplatesPreview,
  };
}

export const categoryCatalog = {
  'visiting-cards': {
    eyebrow: 'Business essentials',
    title: 'Visiting Cards',
    description: 'Shop from glossy, matte, foil, transparent, and rounded-corner business cards.',
    heroTitle: 'Design and print professional visiting cards with high-definition finishing.',
    heroDescription:
      'A practical card catalog with paper stocks, delivery options, and quick reorder-friendly templates.',
    heroImage: genericTemplateImage('Visiting Cards Studio', '334155', 'ffffff'),
    highlights: [
      'Multiple paper stocks and finish options',
      'Fast reorder and save-for-later flow',
      'Ready for real-time personalization later',
    ],
    optionGroups: [
      { label: 'Paper stock', items: ['Standard glossy', 'Premium matte', 'Linen', 'Soft touch'] },
      { label: 'Corners', items: ['Standard', 'Rounded'] },
      { label: 'Finish', items: ['Glossy', 'Matte', 'Foil'] },
    ],
    quickActions: ['Browse templates', 'Upload design', 'Reorder'],
    templates: visitingCardTemplates,
    storyTitle: 'Your business is one of a kind. Your card should feel the same.',
    storyText:
      'Use the browsing flow to compare paper stocks, different finishes, and premium presentation styles before moving into the editor.',
    storyImage: genericTemplateImage('Premium Visiting Card Story', 'fef3c7', '92400e'),
    faq: commonFaq,
    reviews: [
      { name: 'Anand C.', date: '20 Apr 2026', rating: 5, text: 'Good quality and nice finish.' },
      { name: 'Venugopal R.', date: '21 Apr 2026', rating: 5, text: 'Great product and the card stock feels premium.' },
    ],
    relatedCategorySlugs: ['invitations-announcements', 'labels-stickers-packaging', 'stationery-letterheads-notebooks'],
    specs: ['90 x 50 mm', 'Glossy, matte and premium options', 'Single or double-sided print'],
  },
  'invitations-announcements': {
    eyebrow: 'Events and celebrations',
    title: 'Invitations & Announcements',
    description: 'Birthday, wedding, floral, and formal invitations in a variety of printable styles.',
    heroTitle: 'A collection of invitation card styles for weddings, events, and announcements.',
    heroDescription:
      'Pick from many invitation card varieties, preview the design style, then open the editor to personalise it.',
    heroImage: genericTemplateImage('Invitation Cards Studio', '9d174d', 'ffffff'),
    highlights: [
      'Multiple invitation card varieties',
      'Perfect for weddings, parties, and announcements',
      'Simple path into the design editor',
    ],
    optionGroups: [
      { label: 'Format', items: ['Flat', 'Folded', 'Gatefold', 'Square'] },
      { label: 'Paper', items: ['Matte', 'Glossy', 'Luxe textured', 'Recycled'] },
      { label: 'Finish', items: ['Standard', 'Foil accent', 'Emboss style'] },
    ],
    quickActions: ['Browse designs', 'Upload design', 'Open editor'],
    templates: invitationTemplates,
    storyTitle: 'Choose a style that matches the occasion before you design anything.',
    storyText:
      'The product page shows a full invitation-style catalog so you can compare floral, minimal, foil, and wedding layouts in one place.',
    storyImage: genericTemplateImage('Invitation Variety Board', 'fdf2f8', '9d174d'),
    faq: [
      { q: 'Can I see many invitation styles?', a: 'Yes. This category is built to show a broad invitation card variety.' },
      { q: 'Can I open one and customize it?', a: 'Yes. Open any invitation card and move into the editor flow.' },
      { q: 'Can I save a draft?', a: 'Yes. Save for later keeps the design draft in your account and local storage.' },
      { q: 'Will more styles be added later?', a: 'Yes. The structure is ready for future seller-created invitation templates.' },
      { q: 'Can I use my own artwork?', a: 'Yes. Uploaded images already work in the editor.' },
    ],
    reviews: [
      { name: 'Priya S.', date: '18 Apr 2026', rating: 5, text: 'Lovely invite options and the layouts feel premium.' },
      { name: 'Rahul K.', date: '19 Apr 2026', rating: 4, text: 'Nice selection for wedding and event cards.' },
    ],
    relatedCategorySlugs: ['visiting-cards', 'stationery-letterheads-notebooks', 'mugs-albums-gifts'],
    specs: ['Custom invitation sizes', 'Single or folded formats', 'Premium paper and finish options'],
  },
  'clothing-caps-bags': {
    eyebrow: 'Apparel and merch',
    title: 'Clothing, Caps & Bags',
    description: 'Caps, tees, and everyday merch items for teams and brand drops.',
    heroTitle: 'Merchandise that travels with your brand.',
    heroDescription:
      'Browse apparel-friendly layouts, then edit the print area for caps, tote bags, and shirts.',
    heroImage: genericTemplateImage('Caps and Apparel Studio', '365314', 'ffffff'),
    highlights: ['Cap and tee options', 'Great for events and team kits', 'Ready for future bulk workflows'],
    optionGroups: [
      { label: 'Item type', items: ['Cap', 'T-shirt', 'Tote bag', 'Hoodie'] },
      { label: 'Fit', items: ['Small', 'Medium', 'Large', 'Oversized'] },
      { label: 'Print area', items: ['Front', 'Back', 'Left chest', 'Full front'] },
    ],
    quickActions: ['Browse merch', 'Upload design', 'Open editor'],
    templates: merchTemplates,
    storyTitle: 'Build a merch set around the same visual language.',
    storyText:
      'This section helps you compare caps, tees, and bags before you move to custom artwork placement in the editor.',
    storyImage: genericTemplateImage('Merch Story', 'ecfccb', '365314'),
    faq: commonFaq,
    reviews: [
      { name: 'Mansi D.', date: '14 Apr 2026', rating: 5, text: 'The merch section feels organized and easy to browse.' },
      { name: 'Arjun P.', date: '16 Apr 2026', rating: 4, text: 'Useful for team apparel ideas.' },
    ],
    relatedCategorySlugs: ['personalised-pens', 'drinkware', 'mugs-albums-gifts'],
    specs: ['Merch-ready print surfaces', 'Multiple apparel types', 'Great for teams and events'],
  },
  'personalised-pens': {
    eyebrow: 'Office essentials',
    title: 'Personalised Pens',
    description: 'Executive pens, stylus pens, and simple bulk giveaway writing tools.',
    heroTitle: 'A lightweight product line for fast brand visibility.',
    heroDescription:
      'Show polished pens for gifting, events, and office branding while keeping the browsing experience clean.',
    heroImage: genericTemplateImage('Personalised Pens Studio', '4c1d95', 'ffffff'),
    highlights: ['Great for giveaways', 'Bulk-friendly pricing story', 'Gift-ready presentation'],
    optionGroups: [
      { label: 'Pen type', items: ['Metal', 'Plastic', 'Stylus', 'Eco'] },
      { label: 'Pack size', items: ['1 piece', '10 pack', '25 pack', '50 pack'] },
      { label: 'Print', items: ['Logo', 'Full wrap', 'Single colour', 'Engraved'] },
    ],
    quickActions: ['Browse pens', 'Upload design', 'Open editor'],
    templates: penTemplates,
    storyTitle: 'Small products, big brand impressions.',
    storyText:
      'Pens are ideal for a fast-moving catalog section, giving users a simple way to explore bulk merchandise and branded office items.',
    storyImage: genericTemplateImage('Pen Story', 'ede9fe', '4c1d95'),
    faq: commonFaq,
    reviews: [
      { name: 'Sahil M.', date: '12 Apr 2026', rating: 5, text: 'A neat set of writing tools and gift ideas.' },
      { name: 'Riya A.', date: '13 Apr 2026', rating: 4, text: 'Compact and easy to browse.' },
    ],
    relatedCategorySlugs: ['drinkware', 'mugs-albums-gifts', 'stationery-letterheads-notebooks'],
    specs: ['Executive and bulk options', 'Gift and giveaway use-cases', 'Logo-ready surfaces'],
  },
};

export function getCategoryMeta(slug) {
  return (
    categoryCatalog[slug] || {
      eyebrow: 'Catalog',
      title: 'Explore products',
      description: 'Browse products, templates, and ready-made categories.',
      heroTitle: 'A clean product browsing experience.',
      heroDescription:
        'This fallback keeps the catalog usable even when a category does not yet have a custom layout.',
      heroImage: genericTemplateImage('Catalog Preview', 'f8fafc', '334155'),
      highlights: ['Ready for future catalog expansion', 'Consistent browsing flow', 'Simple placeholder structure'],
      optionGroups: [
        { label: 'Type', items: ['Standard', 'Premium', 'Budget'] },
        { label: 'Finish', items: ['Matte', 'Glossy'] },
      ],
      quickActions: ['Browse templates', 'Upload design', 'Open editor'],
      templates: defaultTemplates,
      storyTitle: 'A flexible product layout for future categories.',
      storyText:
        'This generic view keeps the app scalable while the catalog grows with seller content and new print products.',
      storyImage: genericTemplateImage('Catalog Story'),
      faq: commonFaq,
      reviews: [
        { name: 'Customer', date: '20 Apr 2026', rating: 5, text: 'A practical browsing experience.' },
      ],
      relatedCategorySlugs: ['visiting-cards', 'invitations-announcements'],
      specs: ['Scalable catalog placeholder', 'Future-friendly layout', 'Reusable for new products'],
    }
  );
}
