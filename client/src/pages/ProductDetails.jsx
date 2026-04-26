import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import Button from '../components/Button';
import CatalogBreadcrumb from '../components/CatalogBreadcrumb';
import LoadingScreen from '../common/LoadingScreen';
import WishlistButton from '../components/WishlistButton';
import CardCustomizer from '../components/CardCustomizer';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getProductById, getProducts } from '../services/productService';
import { formatPrice } from '../utils/formatPrice';
import { rememberRecentProduct, saveDraft } from '../utils/storage';
import { getProductExperience } from '../data/catalog';
import {
  getDemoProductById,
  getDemoProductsByCategory,
  mergeCatalogItems,
} from '../data/vistaprintCatalog';

const categoryContent = {
  'visiting-cards': {
    marketing: {
      title: "Your business is one of a kind. Now your Visiting Cards can be, too.",
      paragraphs: [
        "With a fresh box of professional Visiting Cards comes confidence – the knowledge that you're prepared for every opportunity that comes your way. Whether you're making first impressions, rewarding regulars with a loyalty card or giving satisfied clients your contact info for next time, we're here to help you look and feel ready to impress.",
        "As you design, we'll offer you a wide range of personalization options - including paper stocks and finish options - that could work for your style, business and budget."
      ],
      bulletsTitle: "Creative ways to use your products.",
      bulletsText: "Are you looking for something specific? Check out these on-trend templates for top industries – Legal, Accounting & Tax Advice, Bakeries, Auto Dealers, Music, Beauty & Spa, Agriculture & Farming, Medical Professionals, Taxi Service, Graphic Design, Courier Services and more.",
      footerText: "SmartPrint offers Visiting Cards design templates in assorted styles."
    },
    faqs: [
      "How do I get started making business cards online?",
      "What are standard business cards and how thick are they?",
      "Is there an extra fee for printing on the back of the cards?",
      "Do you have design templates I can plug my information into?",
      "What are rounded corners?",
      "Do you offer different business card shapes?",
      "What is the difference between Classic and Standard Visiting Cards?",
      "Which paper stock is the best and will suit my design?",
      "Can I print a sample copy of my own design?",
      "Is there any support for bulk orders?"
    ]
  },
  'caps': {
    marketing: {
      title: "Personalise Your Style with Custom Caps.",
      paragraphs: [
        "100% brushed cotton twill. 6-panel. Unstructured. Our hats are one size fits all and come with an adjustable strap. Khaki, Black, Blue, and white caps come with a wheat colour base on the inner substrate.",
        "Custom caps are a smart way to promote your company logo or add an eye-catching, branded touch to your team's workwear. Customized caps with colourful and long-lasting designs look great on work uniforms. They are also popular among college students as they add to their fashion appeal.",
        "Whether you're ordering company apparel or creating something fun for friends and family, custom caps are popular products that get plenty of wear.",
        "At SmartPrint, you can get customized caps online with multicolour logos, artwork or designs to top off any look with a bold statement. Use our intuitive design studio to place your image or text and see exactly what your graphics will look like.",
        "SmartPrint India customizes all its products in facilities located within India."
      ],
      bulletsTitle: "Premium Quality at Best Price",
      bulletsText: "• Even Low Quantities @ Best Prices - We offer low/ single product quantities at affordable prices.\n• High quality products and Easy design - Our wide selection of high-quality products and online design tools make it easy for you to customize and order your favourite products.",
      footerText: "SmartPrint offers Embroidered Caps design templates in assorted styles."
    },
    faqs: [
      "What materials are the caps made of?",
      "Can I embroider my logo on the caps?",
      "What is the minimum order quantity for caps?",
      "Do you offer different sizes for caps?",
      "Can I wash my printed/embroidered cap?",
      "How do I adjust the fit of the cap?",
      "What is the difference between Printed and Embroidered caps?",
      "Can I see a preview before placing the order?"
    ]
  },
  'posters': {
    marketing: {
      title: "Stand Out with Custom Promotional Posters.",
      paragraphs: [
        "Capture attention and share your message loud and clear with custom posters. Perfect for storefronts, events, and trade shows, our posters are designed to get you noticed.",
        "Whether you are promoting a sale, announcing a grand opening, or decorating your office space, our high-quality printing ensures your colors pop and your text is easily readable from a distance.",
        "Choose from a variety of sizes, paper stocks, and finishes to create the perfect poster for your needs."
      ],
      bulletsTitle: "Display Options",
      bulletsText: "Check out our range of accessories to help you display your posters, including snap frames, poster rails, and command strips for easy, damage-free hanging.",
      footerText: "SmartPrint offers Posters design templates in assorted styles."
    },
    faqs: [
      "What sizes of posters do you offer?",
      "What is the best paper stock for outdoor posters?",
      "Can I print a custom size poster?",
      "Do you provide frames or hanging accessories?",
      "How do I avoid pixelation on large posters?",
      "What is the difference between Matte and Glossy finish?"
    ]
  },
  't-shirts': {
    marketing: {
      title: "Wear Your Brand with Custom T-Shirts.",
      paragraphs: [
        "Turn your team, customers, and fans into walking billboards with custom t-shirts. Whether for a corporate event, sports team, or casual workwear, our printed t-shirts offer comfort and style.",
        "We offer a wide range of sizes, colors, and fits for men, women, and kids. Choose from 100% cotton for everyday comfort or performance fabrics for active wear.",
        "Our advanced printing technology ensures your logo or design stays vibrant wash after wash."
      ],
      bulletsTitle: "Customization Options",
      bulletsText: "You can print on the front, back, or left chest. We offer screen printing for bulk orders and direct-to-garment (DTG) printing for detailed, multi-color designs.",
      footerText: "SmartPrint offers T-Shirts design templates in assorted styles."
    },
    faqs: [
      "What are the available sizes for t-shirts?",
      "What is the best way to wash my custom t-shirt?",
      "Can I print on the back of the t-shirt?",
      "What is the difference between Screen Printing and Embroidery?",
      "Do you offer bulk discounts for large orders?",
      "Are the t-shirts pre-shrunk?"
    ]
  },
  'pens': {
    marketing: {
      title: "Make Your Mark with Custom Engraved Pens.",
      paragraphs: [
        "A customized pen is a classic, practical promotional item that keeps your brand at your customers' fingertips. Perfect for corporate gifting, trade show giveaways, or simply stocking your office.",
        "Choose from plastic pens for budget-friendly giveaways, or premium metal pens for executive gifts and special occasions.",
        "Personalize with your company name, logo, or contact information using our high-quality printing or precise laser engraving."
      ],
      bulletsTitle: "Pen Styles",
      bulletsText: "Explore our collection of ballpoint, rollerball, and fountain pens. We offer classic black and blue ink options to suit your professional needs.",
      footerText: "SmartPrint offers Pens design templates in assorted styles."
    },
    faqs: [
      "What is the minimum order quantity for pens?",
      "Can I get my logo engraved on metal pens?",
      "What ink colors are available?",
      "Do the pens come with gift boxes?",
      "How long does the ink last?",
      "Can I order a single pen as a sample?"
    ]
  }
};

function RatingStars({ value = 0, className = '' }) {
  const rounded = Math.round(Number(value) || 0);

  return (
    <div className={`flex items-center gap-1 text-amber-500 ${className}`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <span key={index} className={index < rounded ? 'text-amber-500' : 'text-slate-300'}>
          ★
        </span>
      ))}
    </div>
  );
}

function estimateDeliveryDate(pincode, speed) {
  const today = new Date();
  const code = String(pincode || '').trim();
  const metroPrefixes = ['110', '400', '500', '560', '600', '700', '380'];
  const isMetro = metroPrefixes.some((prefix) => code.startsWith(prefix));
  const sameDay = /same day/i.test(speed);
  const offsetDays = sameDay ? (isMetro ? 0 : 1) : isMetro ? 2 : 4;
  const date = new Date(today);
  date.setDate(today.getDate() + offsetDays);

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}

function getQuantityOptions(product) {
  const tiers = (product?.pricingTiers || []).map((tier) => ({
    quantity: tier.quantity,
    price: Number(tier.price || 0),
  }));

  if (tiers.length) {
    return tiers;
  }

  return [
    { quantity: 100, price: Number(product?.basePrice || 200) || 200 },
    { quantity: 250, price: Number(product?.basePrice || 200) * 2.25 || 450 },
    { quantity: 500, price: Number(product?.basePrice || 200) * 4.25 || 850 },
  ];
}

export default function ProductDetails() {
  const params = useParams();
  const productId = params.id || params.productId;
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedSpeed, setSelectedSpeed] = useState('Standard');
  const [selectedCorner, setSelectedCorner] = useState('Standard');
  const [selectedQuantity, setSelectedQuantity] = useState(100);
  const [selectedFinish, setSelectedFinish] = useState('');
  const [pincode, setPincode] = useState('110001');
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeDetails, setActiveDetails] = useState(false);
  const [showCustomizer, setShowCustomizer] = useState(false);

  const location = useLocation();
  const displayTitle = location.state?.title || product?.title || product?.name || 'Product details';
  const categorySlug = product?.category?.slug || params.category || params.categorySlug || 'visiting-cards';
  const shapeSlug = product?.shape?.slug || params.shape || '';
  
  const content = categoryContent[categorySlug] || categoryContent['visiting-cards'];

  useDocumentTitle(product ? `${displayTitle} - Details` : 'Product details');

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        const data = await getProductById(productId);
        if (!active) return;

        setProduct(data.product);
        rememberRecentProduct(data.product.id);
      } catch {
        let fallback = getDemoProductById(productId);
        
        // If still no fallback, generate a generic dummy product dynamically
        if (!fallback) {
          fallback = {
            id: productId,
            title: location.state?.title || params.shape?.replace(/-/g, ' ') || 'Custom Product',
            name: location.state?.title || params.shape?.replace(/-/g, ' ') || 'Custom Product',
            category: { slug: categorySlug, name: categorySlug.replace(/-/g, ' ') },
            shape: { slug: shapeSlug || 'standard', name: shapeSlug?.replace(/-/g, ' ') || 'Standard' },
            basePrice: 200,
            price: 200,
            pricingTiers: [
              { quantity: 100, price: 200 },
              { quantity: 250, price: 450 },
              { quantity: 500, price: 850 }
            ],
            images: [],
            thumbnail: `https://api.dicebear.com/7.x/shapes/svg?seed=${productId}`,
            description: 'Custom product details will be displayed here once fully configured by the seller.',
            specs: ['Premium Quality', 'Customizable Design'],
            highlights: ['Great Value', 'Fast Delivery']
          };
        }

        if (active && fallback) {
          setProduct(fallback);
          rememberRecentProduct(fallback.id);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    let active = true;

    async function loadRelatedProducts() {
      if (!product?.category?.slug) {
        setRelatedProducts([]);
        return;
      }

      try {
        const demoProducts = getDemoProductsByCategory(product.category.slug);
        const data = await getProducts({ category: product.category.slug });
        if (!active) return;

        const merged = mergeCatalogItems(demoProducts, data.products || [], 'id').filter((item) => item.id !== product.id);
        setRelatedProducts(merged.slice(0, 6));
      } catch {
        if (active) {
          setRelatedProducts(
            getDemoProductsByCategory(product.category.slug)
              .filter((item) => item.id !== product.id)
              .slice(0, 6),
          );
        }
      }
    }

    loadRelatedProducts();

    return () => {
      active = false;
    };
  }, [product?.category?.slug, product?.id]);

  useEffect(() => {
    if (!product) return;

    setSelectedImageIndex(0);
    setSelectedSpeed('Standard');
    setSelectedCorner('Standard');
    setSelectedQuantity(getQuantityOptions(product)[0]?.quantity || 100);
    setSelectedFinish(location.state?.finish || '');
    setMessage('');
  }, [product, location.state?.finish]);

  const experience = useMemo(() => {
    if (!product?.category?.slug) return null;
    return getProductExperience(product.category.slug);
  }, [product]);

  const galleryImages = useMemo(() => {
    const images = (product?.images || []).map((image) => image.url);
    return images.length ? images : [product?.thumbnail || product?.imageUrl || experience?.heroImage];
  }, [product, experience]);

  const quantityOptions = useMemo(() => getQuantityOptions(product), [product]);
  const selectedTier = quantityOptions.find((option) => option.quantity === Number(selectedQuantity)) || quantityOptions[0];
  const selectedPrice = selectedTier?.price || Number(product?.basePrice || 0);
  const deliveryDate = estimateDeliveryDate(pincode, selectedSpeed);
  const finishOptions =
    experience?.optionGroups?.find((group) => /finish|paper/i.test(group.label || ''))?.items || [];
  const cornerOptions =
    experience?.optionGroups?.find((group) => /corner/i.test(group.label || ''))?.items || ['Standard', 'Rounded'];
  const deliveryOptions =
    experience?.optionGroups?.find((group) => /delivery/i.test(group.label || ''))?.items || ['Standard', 'Same Day Delivery'];
  const highlights = (product?.highlights || []).length ? product.highlights : experience?.highlights || [];
  const specs = (product?.specs || []).length ? product.specs : experience?.specs || [];
  const selectedGalleryImage = galleryImages[selectedImageIndex] || galleryImages[0];

  if (loading) {
    return <LoadingScreen label="Loading product" />;
  }

  if (!product) {
    return (
      <div className="rounded-[28px] border border-slate-200 bg-white p-8 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
        <p className="text-slate-700">Product not found.</p>
        <Button as={Link} to="/products" className="mt-4">
          Back to products
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <CatalogBreadcrumb
        items={[
          { label: 'Home', to: '/' },
          { label: product.category?.name || 'Category', to: `/product/${categorySlug}` },
          { label: product.shape?.name || shapeSlug || 'Shape', to: shapeSlug ? `/product/${categorySlug}/${shapeSlug}` : undefined },
          { label: displayTitle },
        ]}
      />

      {/* Card Customizer for Visiting Cards */}
      {(categorySlug === 'visiting-cards' || product?.category?.slug === 'visiting-cards') && showCustomizer && (
        <CardCustomizer
          productId={product.id}
          categorySlug={categorySlug}
          shapeSlug={shapeSlug}
          onNext={(data) => {
            console.log('Customization data:', data);
            setShowCustomizer(false);
          }}
        />
      )}

      {/* Product Details Section */}
      {true ? (<>
        <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-[34px] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.08)]">
            <div className="group relative aspect-[4/3] bg-slate-50 p-4 sm:p-5">
              <div className="absolute right-5 top-5 z-10">
                <WishlistButton productId={product.id} />
              </div>

              <img
                src={selectedGalleryImage}
                alt={product.title}
                className="h-full w-full rounded-[26px] object-cover transition duration-500 group-hover:scale-105"
              />
            </div>

            <div className="border-t border-slate-100 bg-white p-4 sm:p-5">
              <div className="flex gap-3 overflow-x-auto pb-1">
                {galleryImages.map((url, index) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    className={`group h-16 w-16 shrink-0 overflow-hidden rounded-2xl border transition ${
                      selectedImageIndex === index
                        ? 'border-[#006AFF] ring-2 ring-sky-100'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <img src={url} alt={`${product.title} ${index + 1}`} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <details className="group rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)]" open>
            <summary className="cursor-pointer list-none text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">
              See details
            </summary>
            <div className="mt-4 grid gap-3 text-sm leading-6 text-slate-700">
              <div className="rounded-[20px] bg-slate-50 px-4 py-3">
                {product.description || 'Seller description not available yet.'}
              </div>
              {product.aiDescription ? (
                <div className="rounded-[20px] bg-slate-50 px-4 py-3">{product.aiDescription}</div>
              ) : null}
              {specs.map((spec) => (
                <div key={spec} className="rounded-[20px] bg-slate-50 px-4 py-3">
                  {spec}
                </div>
              ))}
            </div>
          </details>
        </div>

        <div className="rounded-[34px] border border-slate-200 bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-slate-500">{product.category?.name || 'Print product'}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">{displayTitle}</h1>
            </div>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              MRP incl. GST
            </span>
          </div>

          <button
            type="button"
            onClick={() => setActiveDetails((current) => !current)}
            className="mt-4 flex items-center gap-2 text-left"
          >
            <RatingStars value={experience?.rating || 4.5} />
            <span className="text-sm text-slate-600">
              {experience?.rating || '4.5'} ({experience?.reviewCount || 0} reviews)
            </span>
          </button>

          <ul className="mt-5 space-y-3 text-sm leading-6 text-slate-700">
            {highlights.map((point) => (
              <li key={point} className="flex gap-3">
                <span className="mt-2 h-2 w-2 rounded-full bg-[#006AFF]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-[28px] border border-slate-200 bg-slate-50 p-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">Price</p>
                <p className="mt-1 text-3xl font-semibold text-slate-950">{formatPrice(selectedPrice)}</p>
                <p className="text-sm text-slate-500">
                  {formatPrice(selectedPrice / Number(selectedTier?.quantity || 100))} each / {selectedTier?.quantity || 100}{' '}
                  units
                </p>
              </div>
              <div className="rounded-[22px] bg-white px-4 py-3 text-sm text-slate-600 shadow-[0_10px_24px_rgba(15,23,42,0.08)]">
                <p>Delivery to {pincode || '110001'}</p>
                <p className="font-medium text-slate-950">
                  {deliveryDate} <span className="font-normal text-emerald-600">FREE</span>
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Button
                as={Link}
                to={shapeSlug ? `/product/${categorySlug}/${shapeSlug}/${product.id}/templates` : `/product/${categorySlug}/${product.id}/templates`}
                className="w-full bg-[#006AFF] text-white hover:bg-[#0054d9]"
              >
                Browse Designs
              </Button>
              <Button 
                variant="secondary" 
                className="w-full border-slate-300 text-slate-900 font-semibold" 
                onClick={() => {
                  setShowCustomizer(true);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Upload Design
              </Button>
            </div>
          </div>

          <div className="mt-6 grid gap-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-950">Delivery speed</label>
              <div className="grid gap-2 sm:grid-cols-2">
                {deliveryOptions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSelectedSpeed(item)}
                    className={`rounded-2xl border px-4 py-3 text-sm transition ${
                      selectedSpeed === item
                        ? 'border-[#006AFF] bg-sky-50 text-sky-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-950">Corners</label>
              <select
                value={selectedCorner}
                onChange={(event) => setSelectedCorner(event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#006AFF]"
              >
                {cornerOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-950">Quantity</label>
              <div className="grid gap-2 sm:grid-cols-3">
                {quantityOptions.map((option) => {
                  const unitPrice = option.price / option.quantity;

                  return (
                    <button
                      key={option.quantity}
                      type="button"
                      onClick={() => setSelectedQuantity(option.quantity)}
                      className={`rounded-2xl border px-4 py-3 text-left transition ${
                        selectedQuantity === option.quantity
                          ? 'border-[#006AFF] bg-sky-50 text-sky-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <span className="block text-sm font-semibold">{option.quantity}</span>
                      <span className="block text-xs text-slate-500">{formatPrice(option.price)}</span>
                      <span className="block text-xs text-slate-500">{formatPrice(unitPrice)} each</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {finishOptions.length ? (
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-950">Paper / texture / finish</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {finishOptions.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setSelectedFinish(item)}
                      className={`rounded-2xl border px-4 py-3 text-sm transition ${
                        selectedFinish === item
                          ? 'border-[#006AFF] bg-sky-50 text-sky-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-6 rounded-[28px] border border-slate-200 bg-white p-5">
            <div className="grid gap-3 text-sm text-slate-600">
              <label className="block">
                <span className="mb-2 block font-semibold text-slate-950">Pincode</span>
                <input
                  value={pincode}
                  onChange={(event) => setPincode(event.target.value)}
                  inputMode="numeric"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-[#006AFF]"
                  placeholder="110001"
                />
              </label>
              <p>Calculated delivery date updates as you change speed or pincode.</p>
              {selectedFinish ? <p>Selected finish: {selectedFinish}</p> : null}
              {selectedCorner ? <p>Selected corners: {selectedCorner}</p> : null}
            </div>
          </div>

          {activeDetails ? (
            <div className="mt-6 rounded-[28px] border border-slate-200 bg-slate-50 p-5 text-sm leading-6 text-slate-700">
              <p className="font-semibold text-slate-950">Expanded product details</p>
              <p className="mt-2">
                Seller-defined bullets, pricing tiers, finish options, and delivery selections are surfaced here without changing the editor flow.
              </p>
            </div>
          ) : null}
        </div>
        </section>

        {/* NEW SECTION: Explore most popular templates */}
        <section className="mt-16 space-y-6">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-slate-900">Explore most popular templates</h2>
            <Link to={`/product/${categorySlug}/templates`} className="text-[13px] font-semibold text-slate-900 underline hover:text-[#006AFF]">Browse all →</Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="group rounded-[24px] bg-slate-50 p-4 border border-slate-200 transition hover:shadow-md cursor-pointer">
                <div className="aspect-[1.6/1] overflow-hidden rounded-[16px] bg-white border border-slate-200 p-2 flex items-center justify-center relative">
                  <img src={`https://api.dicebear.com/7.x/shapes/svg?seed=template${i}${categorySlug}`} alt={`Template ${i}`} className="w-full h-full object-cover opacity-80 rounded-[12px] group-hover:scale-105 transition duration-500" />
                </div>
                <div className="mt-4 flex gap-2 items-center">
                  <span className="w-[18px] h-[18px] rounded-full bg-[#185b8c] border-2 border-white shadow-sm ring-1 ring-slate-200"></span>
                  <span className="w-[18px] h-[18px] rounded-full bg-[#a33232] border-2 border-white shadow-sm ring-1 ring-slate-200"></span>
                  <span className="w-[18px] h-[18px] rounded-full bg-[#327457] border-2 border-white shadow-sm ring-1 ring-slate-200"></span>
                  <span className="w-[18px] h-[18px] rounded-full bg-[#d7a12b] border-2 border-white shadow-sm ring-1 ring-slate-200"></span>
                  <span className="text-[13px] text-slate-600 font-medium ml-1">+4</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* NEW SECTION: Your business is one of a kind */}
        <section className="mt-16 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="space-y-5">
            <h2 className="text-[28px] lg:text-[32px] font-bold text-slate-900 leading-[1.2]">{content.marketing.title}</h2>
            {content.marketing.paragraphs.map((p, idx) => (
              <p key={idx} className="text-[14px] text-slate-700 leading-relaxed">
                {p}
              </p>
            ))}
            <h3 className="font-semibold text-slate-900 mt-8 text-[15px]">{content.marketing.bulletsTitle}</h3>
            {content.marketing.bulletsText.split('\n').map((bullet, idx) => (
              <p key={idx} className="text-[14px] text-slate-700 leading-relaxed">
                {bullet}
              </p>
            ))}
            <p className="text-[14px] text-slate-700 leading-relaxed">
              For Bulk orders exceeding Rs. 10,000 in value, contact our <a href="#" className="underline font-medium hover:text-[#006AFF]">Customer Care</a> for any assistance.
            </p>
            <div className="mt-8 space-y-4">
              <p className="font-semibold text-[14px] text-slate-900">Country of origin: India</p>
              <p className="text-[14px] text-slate-900 font-medium">
                {content.marketing.footerText || `SmartPrint offers ${displayTitle} design templates in assorted styles.`}
              </p>
              <p className="text-[14px] font-semibold text-slate-900 pt-2"><a href="#" className="hover:text-[#006AFF] flex items-center gap-1">FAQs <span className="text-[16px] font-light ml-1">→</span></a></p>
            </div>
          </div>
          <div className="bg-[#f2f4f7] rounded-[32px] overflow-hidden flex justify-center items-center aspect-[4/3] lg:aspect-square relative">
            <img src={`https://api.dicebear.com/7.x/shapes/svg?seed=branding-${categorySlug}`} alt="Business Branding" className="absolute inset-0 w-full h-full object-cover opacity-70" />
            <div className="absolute inset-0 bg-gradient-to-tr from-white/40 to-transparent mix-blend-overlay"></div>
          </div>
        </section>

      </>) : null}

      {true ? (<>
        <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Related products</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">More from this category</h2>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {relatedProducts.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(`/product/${categorySlug}/${shapeSlug || item.shape?.slug || ''}/${item.id}`)}
              className="group overflow-hidden rounded-[28px] border border-slate-200 bg-white text-left shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,23,42,0.1)]"
            >
              <div className="overflow-hidden aspect-[4/3] bg-slate-50 p-4">
                <img src={item.thumbnail || item.imageUrl} alt={item.title} className="h-full w-full rounded-[20px] object-cover transition duration-500 group-hover:scale-110" />
              </div>
              <div className="p-5">
                <p className="text-base font-semibold text-slate-950">{item.title}</p>
                <p className="mt-1 text-sm text-slate-500">{item.seller?.name || 'Seller product'}</p>
                <p className="mt-3 text-lg font-semibold text-slate-950">{formatPrice(item.basePrice || item.price)}</p>
              </div>
            </button>
          ))}
        </div>

        {/* NEW SECTION: Frequently bought together */}
        <section className="mt-20 space-y-6">
          <h2 className="text-[24px] font-bold text-slate-900">Frequently bought together with this product</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
            {[
              {name: 'Wooden Diary with Pen', price: 900},
              {name: 'Raised Foil Postcards', price: 200},
              {name: 'Metal Card Holder', price: 150},
              {name: 'Two Tone Coffee Mugs', price: 400},
              {name: 'Canvas Roll', price: 800},
              {name: 'Plastic Pens', price: 60}
            ].map((item, i) => (
              <div key={i} className="group cursor-pointer">
                <div className="aspect-[4/5] bg-[#f8f9fa] border border-slate-200 rounded-[20px] overflow-hidden p-4 relative flex items-center justify-center">
                  <button className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full w-8 h-8 flex items-center justify-center shadow-sm text-slate-400 hover:text-red-500 transition z-10">
                    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                  </button>
                  <img src={`https://api.dicebear.com/7.x/identicon/svg?seed=${item.name}`} alt={item.name} className="w-[80%] h-[80%] object-contain opacity-80 group-hover:scale-110 transition duration-500" />
                </div>
                <div className="mt-4">
                  <h3 className="text-[14px] font-semibold text-slate-900 group-hover:underline line-clamp-2 leading-tight">{item.name}</h3>
                  <p className="text-[13px] text-slate-500 mt-1.5">From {formatPrice(item.price)} each</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* NEW SECTION: Reviews */}
        <section className="mt-20 border-t border-slate-200 pt-16">
          <div className="flex flex-col md:flex-row gap-12 lg:gap-24">
            <div className="w-full md:w-[280px] shrink-0">
              <h2 className="text-[24px] font-bold text-slate-900">Reviews</h2>
              <div className="flex items-center gap-2 mt-3">
                <RatingStars value={4.5} /> 
                <span className="font-semibold text-slate-900 ml-1">4.5</span> 
                <span className="text-slate-500 text-[14px]">(1244)</span>
              </div>
              <Button variant="secondary" className="w-full mt-6 bg-white border-slate-300 font-semibold text-slate-900 shadow-sm">Write a Review</Button>
              
              <div className="mt-10">
                <h3 className="font-semibold text-[14px] mb-4 text-slate-900">Filter By</h3>
                <div className="space-y-3 text-[14px] text-slate-600">
                  <label className="flex items-center gap-3 cursor-pointer"><input type="radio" name="rating" className="w-4 h-4 accent-[#006AFF]" /> <RatingStars value={5} /> <span className="flex-1 text-slate-900 text-[13px] whitespace-nowrap">5 stars (99%)</span></label>
                  <label className="flex items-center gap-3 cursor-pointer"><input type="radio" name="rating" className="w-4 h-4 accent-[#006AFF]" /> <RatingStars value={4} /> <span className="flex-1 text-slate-900 text-[13px] whitespace-nowrap">4 stars (9%)</span></label>
                  <label className="flex items-center gap-3 cursor-pointer opacity-50"><input type="radio" name="rating" className="w-4 h-4 accent-[#006AFF]" disabled /> <RatingStars value={3} /> <span className="flex-1 text-slate-900 text-[13px] whitespace-nowrap">3 stars (1%)</span></label>
                  <label className="flex items-center gap-3 cursor-pointer opacity-50"><input type="radio" name="rating" className="w-4 h-4 accent-[#006AFF]" disabled /> <RatingStars value={2} /> <span className="flex-1 text-slate-900 text-[13px] whitespace-nowrap">2 stars (0%)</span></label>
                  <label className="flex items-center gap-3 cursor-pointer opacity-50"><input type="radio" name="rating" className="w-4 h-4 accent-[#006AFF]" disabled /> <RatingStars value={1} /> <span className="flex-1 text-slate-900 text-[13px] whitespace-nowrap">1 star (0%)</span></label>
                </div>
              </div>
            </div>

            <div className="flex-1">
              <div className="flex flex-wrap gap-4 justify-between items-end border-b border-slate-200 pb-5 mb-8">
                <h3 className="text-[20px] font-bold text-slate-900">Reviewed by 1244 customers</h3>
                <div className="flex flex-wrap gap-3">
                  <div className="relative">
                    <div className="flex items-center border border-slate-300 rounded-[8px] bg-white px-3 py-1.5 focus-within:border-[#006AFF] focus-within:ring-1 focus-within:ring-[#006AFF]">
                      <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-slate-400 mr-2"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                      <input type="text" placeholder="Search reviews" className="w-[140px] text-[13px] outline-none" />
                    </div>
                  </div>
                  <div className="flex items-center border border-slate-300 rounded-[8px] bg-white px-3 py-1.5 cursor-pointer text-[13px]">
                    <span className="text-slate-500 mr-2 border-r border-slate-300 pr-2">Filter By</span>
                    <span className="font-medium mr-2">All ratings</span>
                    <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
                  </div>
                  <div className="flex items-center border border-slate-300 rounded-[8px] bg-white px-3 py-1.5 cursor-pointer text-[13px]">
                    <span className="text-slate-500 mr-2 border-r border-slate-300 pr-2">Sort by</span>
                    <span className="font-medium mr-2">Most Recent</span>
                    <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"/></svg>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                {[
                  {name: "Kumar S.", title: "Awesome card", text: "Awesome card printing and very fast delivery, thank you Vistaprint", date: "22 Apr 2026"},
                  {name: "Siddhant G.", title: "Insane", text: "Really great... Quality and quantity matched as per thinking... Value for money", date: "22 Apr 2026"},
                  {name: "Pratik R.", title: "Recommended", text: "I am satisfied", date: "22 Apr 2026"},
                  {name: "NextGen S.", title: "Quality is good", text: "Good quality and prompt delivery", date: "21 Apr 2026"}
                ].map((review, i) => (
                  <div key={i} className="border-b border-slate-100 pb-8 last:border-0 last:pb-0">
                    <RatingStars value={5} className="mb-3 scale-90 origin-left" />
                    <h4 className="font-bold text-[15px] text-slate-900">{review.title}</h4>
                    <p className="text-[13px] text-slate-500 mt-1.5 mb-4">{review.date} | {review.name} | <span className="text-emerald-600 font-medium">✓ Verified Buyer</span></p>
                    <p className="text-[14px] text-slate-700 leading-relaxed">{review.text}</p>
                    
                    <div className="mt-5 bg-slate-50 rounded-[16px] p-5 border border-slate-200">
                      <p className="font-bold text-slate-900 mb-2 text-[13px]">Response from SmartPrint Customer Care Team:</p>
                      <p className="text-[14px] text-slate-600 leading-relaxed">We are glad you liked our service. We look forward to serving you in the future. Happy shopping!</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-10 flex items-center justify-between text-[13px] text-slate-600">
                <span>Displaying Reviews 1-4</span>
                <div className="flex gap-1">
                  <button className="w-8 h-8 flex items-center justify-center rounded-md border border-slate-200 opacity-50 cursor-not-allowed">{'<'}</button>
                  <button className="w-8 h-8 flex items-center justify-center rounded-md border border-[#006AFF] bg-sky-50 text-[#006AFF] font-medium">1</button>
                  <button className="w-8 h-8 flex items-center justify-center rounded-md border border-slate-200 hover:bg-slate-50">2</button>
                  <button className="w-8 h-8 flex items-center justify-center rounded-md border border-slate-200 hover:bg-slate-50">3</button>
                  <span className="w-8 h-8 flex items-center justify-center">...</span>
                  <button className="w-8 h-8 flex items-center justify-center rounded-md border border-slate-200 hover:bg-slate-50">{'>'}</button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* NEW SECTION: FAQ */}
        <section className="mt-20 bg-[#f8f7f4] rounded-[32px] p-8 lg:p-14">
          <div className="grid lg:grid-cols-[300px_1fr] gap-10 lg:gap-20">
            <h2 className="text-[24px] lg:text-[28px] font-bold text-slate-900">Frequently Asked Questions</h2>
            <div className="space-y-0">
              {content.faqs.map((faq, i) => (
                <details key={i} className="group border-b border-slate-300 py-5 first:pt-0 last:border-0">
                  <summary className="flex justify-between items-center cursor-pointer font-semibold text-[15px] text-slate-900 list-none outline-none">
                    <span>{i+1}) {faq}</span>
                    <span className="text-[24px] font-light text-slate-400 group-open:rotate-180 transition-transform origin-center ml-4 leading-none inline-block">▾</span>
                  </summary>
                  <p className="mt-5 text-[14px] text-slate-600 leading-relaxed pr-8">
                    We offer a wide variety of design options and templates for you to choose from. You can also upload your own design if you prefer. Our design tool is easy to use and allows you to customize your {categorySlug.replace('-', ' ')} exactly how you want them, giving you complete control over the final product.
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
        
        </section>
      </>) : null}
    </div>
  );
}
