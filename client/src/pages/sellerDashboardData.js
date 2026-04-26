export const sidebarItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'products', label: 'My Products', icon: 'products' },
  { id: 'orders', label: 'Orders', icon: 'orders' },
  { id: 'earnings', label: 'Earnings', icon: 'earnings' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export const categoryOptions = ['Card', 'Poster', 'Banner', 'T-shirt'];

export const initialDraft = {
  title: '',
  price: '',
  category: 'Card',
  description: '',
  imageDataUrl: '',
  imageName: '',
  baseDesignDataUrl: '',
  baseDesignName: '',
};

export const sampleProducts = [
  {
    id: 'prd-1',
    title: 'Standard Visiting Card',
    price: 200,
    category: 'Card',
    imageUrl: 'https://placehold.co/900x700/e2e8f0/334155?text=Standard+Card',
    baseDesignUrl: 'https://placehold.co/900x700/f8fafc/0f172a?text=Base+Design',
    description: 'Clean business card with a modern finish.',
    createdAt: '2026-04-20T10:15:00.000Z',
  },
  {
    id: 'prd-2',
    title: 'Matte Poster',
    price: 450,
    category: 'Poster',
    imageUrl: 'https://placehold.co/900x700/f1f5f9/475569?text=Matte+Poster',
    baseDesignUrl: 'https://placehold.co/900x700/f8fafc/0f172a?text=Poster+Template',
    description: 'Soft matte poster for promotions and events.',
    createdAt: '2026-04-18T10:15:00.000Z',
  },
  {
    id: 'prd-3',
    title: 'Premium Banner',
    price: 1200,
    category: 'Banner',
    imageUrl: 'https://placehold.co/900x700/e0f2fe/0f172a?text=Premium+Banner',
    baseDesignUrl: 'https://placehold.co/900x700/f8fafc/0f172a?text=Banner+Template',
    description: 'Large format banner for storefront and events.',
    createdAt: '2026-04-15T10:15:00.000Z',
  },
  {
    id: 'prd-4',
    title: 'Classic T-shirt',
    price: 699,
    category: 'T-shirt',
    imageUrl: 'https://placehold.co/900x700/ecfccb/365314?text=Classic+T-shirt',
    baseDesignUrl: 'https://placehold.co/900x700/f8fafc/0f172a?text=Shirt+Template',
    description: 'Minimal everyday custom t-shirt.',
    createdAt: '2026-04-14T10:15:00.000Z',
  },
];

export const sampleOrders = [
  {
    id: 'ord-1',
    productId: 'prd-1',
    productName: 'Standard Visiting Card',
    productImage: 'https://placehold.co/240x180/e2e8f0/334155?text=Card',
    customerName: 'Anita Sharma',
    designPreview: 'https://placehold.co/240x180/f8fafc/0f172a?text=Design',
    status: 'PENDING',
    amount: 200,
    createdAt: '2026-04-22T08:20:00.000Z',
  },
  {
    id: 'ord-2',
    productId: 'prd-2',
    productName: 'Matte Poster',
    productImage: 'https://placehold.co/240x180/f1f5f9/334155?text=Poster',
    customerName: 'Rahul Verma',
    designPreview: 'https://placehold.co/240x180/f8fafc/0f172a?text=Preview',
    status: 'PROCESSING',
    amount: 450,
    createdAt: '2026-04-22T07:40:00.000Z',
  },
  {
    id: 'ord-3',
    productId: 'prd-3',
    productName: 'Premium Banner',
    productImage: 'https://placehold.co/240x180/e0f2fe/0f172a?text=Banner',
    customerName: 'Farhan Khan',
    designPreview: 'https://placehold.co/240x180/f8fafc/0f172a?text=Design',
    status: 'SHIPPED',
    amount: 1200,
    createdAt: '2026-04-21T06:20:00.000Z',
  },
];

export const earningsSeries = [
  { label: 'Mon', value: 12 },
  { label: 'Tue', value: 18 },
  { label: 'Wed', value: 8 },
  { label: 'Thu', value: 24 },
  { label: 'Fri', value: 20 },
  { label: 'Sat', value: 30 },
  { label: 'Sun', value: 16 },
];

export const statusTone = {
  PENDING: {
    label: 'Pending',
    badge: 'bg-amber-100 text-amber-800 ring-amber-200',
    dot: 'bg-amber-500',
  },
  PROCESSING: {
    label: 'Processing',
    badge: 'bg-sky-100 text-sky-800 ring-sky-200',
    dot: 'bg-sky-500',
  },
  SHIPPED: {
    label: 'Shipped',
    badge: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
    dot: 'bg-emerald-500',
  },
};
