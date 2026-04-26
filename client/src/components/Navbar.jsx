import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from './Button';
import { useAuth } from '../context/AuthContext';
import { catalogTabs, getCategoryMeta, getDemoShapesByCategory, mergeShapes } from '../data/vistaprintCatalog';
import { getCategories } from '../services/categoryService';
import { getShapesByCategory } from '../services/productService';

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path d="M20.8 4.6c-1.5-1.6-4-1.8-5.8-.3L12 7.2l-3-2.9C7.2 2.8 4.7 3 3.2 4.6c-1.8 1.9-1.7 5 .2 6.8L12 20l8.6-8.6c1.9-1.8 2-4.9.2-6.8Z" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path d="M3 4h2l2.2 10.5A2 2 0 0 0 9.2 16h7.8a2 2 0 0 0 1.9-1.4L21 8H6" />
      <circle cx="10" cy="20" r="1.5" />
      <circle cx="17" cy="20" r="1.5" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c1.7-3.5 4.3-5 7-5s5.3 1.5 7 5" strokeLinecap="round" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  );
}

function ArrowIcon({ direction = 'right' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={`h-4 w-4 ${direction === 'left' ? 'rotate-180' : ''}`}
    >
      <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function HelpIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path d="M9.5 9a2.5 2.5 0 1 1 4.4 1.6c-.7.7-1.4 1-1.9 1.7-.4.5-.5 1-.5 1.7" strokeLinecap="round" />
      <circle cx="12" cy="12" r="9" />
      <path d="M12 17h.01" strokeLinecap="round" />
    </svg>
  );
}

function ProjectsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
      <path d="M4 5h16v14H4z" />
      <path d="M7 5v14" strokeLinecap="round" />
      <path d="M4 9h16" strokeLinecap="round" />
    </svg>
  );
}

function TopAction({ to, label, icon: Icon, sublabel }) {
  return (
    <Link 
      to={to} 
      className="group relative flex flex-col items-center gap-1 text-slate-900 transition hover:text-[#006AFF]"
    >
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition group-hover:border-[#006AFF] group-hover:bg-sky-50 group-hover:text-[#006AFF]">
        <Icon />
      </span>
      <span className="pointer-events-none absolute top-full mt-2 flex flex-col items-center opacity-0 transition-opacity group-hover:opacity-100 z-[60]">
        <span className="whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-white shadow-xl">
          {label}
          {sublabel && <span className="ml-1 opacity-70">({sublabel})</span>}
        </span>
        <span className="h-2 w-2 -translate-y-1 rotate-45 bg-slate-900" />
      </span>
    </Link>
  );
}

function DropdownAction({ icon: Icon, label, sublabel, content }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex flex-col items-center gap-1 text-slate-900 transition hover:text-[#006AFF]"
      >
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition group-hover:border-[#006AFF] group-hover:bg-sky-50 group-hover:text-[#006AFF]">
          <Icon />
        </span>
        <span className="pointer-events-none absolute top-full mt-2 flex flex-col items-center opacity-0 transition-opacity group-hover:opacity-100 z-[60]">
          <span className="whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-white shadow-xl">
            {label}
            {sublabel && <span className="ml-1 opacity-70">({sublabel})</span>}
          </span>
          <span className="h-2 w-2 -translate-y-1 rotate-45 bg-slate-900" />
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-[calc(100%+16px)] z-[70] w-[320px] rounded-[24px] border border-slate-200 bg-white p-5 shadow-[0_30px_70px_rgba(15,23,42,0.15)] text-left cursor-default">
          {content}
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('visiting-cards');
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [shapeMap, setShapeMap] = useState({});
  const profileMenuRef = useRef(null);
  const menuRef = useRef(null);
  const pinnedSlugs = useMemo(() => new Set(catalogTabs.map((tab) => tab.slug)), []);

  useEffect(() => {
    let active = true;

    async function loadNavigation() {
      try {
        const categoryData = await getCategories().catch(() => ({ categories: [] }));
        const shapeData = await Promise.all(
          catalogTabs.map(async (tab) => {
            const demoShapes = getDemoShapesByCategory(tab.slug);
            const liveShapes = await getShapesByCategory(tab.slug).then((data) => data.shapes || []).catch(() => []);
            return mergeShapes(demoShapes, liveShapes);
          }),
        );

        if (!active) return;

        setCategories(categoryData.categories || []);
        setShapeMap(
          catalogTabs.reduce((accumulator, tab, index) => {
            accumulator[tab.slug] = shapeData[index]?.shapes || [];
            return accumulator;
          }, {}),
        );
      } catch {
        if (active) {
          setCategories([]);
          setShapeMap({});
        }
      }
    }

    loadNavigation();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileOpen(false);
      }

      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setProfileOpen(false);
        setMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const extraCategories = categories.filter((category) => !pinnedSlugs.has(category.slug));
  const activeMeta = activeTab === 'more' ? null : getCategoryMeta(activeTab);
  const activeShapes = shapeMap[activeTab] || [];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-[1800px] flex-col gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6">
          <Link to="/" className="flex shrink-0 items-center gap-3">
            <img
              src="/smartprint-logo.png"
              alt="SmartPrint"
              className="h-10 w-10 object-contain md:h-12 md:w-12"
            />
            <div className="hidden leading-tight lg:block">
              <p className="text-base font-bold tracking-tight text-slate-950">SmartPrint</p>
              <p className="text-[10px] text-slate-500">VistaPrint India Clone</p>
            </div>
          </Link>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              const trimmed = searchQuery.trim();
              navigate(trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : '/products');
            }}
            className="flex min-w-[280px] flex-1 items-center justify-center"
          >
            <div className="flex w-full max-w-3xl items-center gap-3 rounded-[18px] border border-slate-300 bg-white px-5 py-3 text-slate-500 shadow-[0_10px_30px_rgba(15,23,42,0.06)] transition hover:border-slate-400 hover:shadow-[0_14px_32px_rgba(15,23,42,0.08)]">
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                type="text"
                placeholder="Search"
                className="w-full border-0 bg-transparent text-slate-700 outline-none placeholder:italic placeholder:text-slate-500"
              />
              <button
                type="submit"
                aria-label="Search"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-900 transition hover:bg-slate-100"
              >
                <SearchIcon />
              </button>
            </div>
          </form>

          <div className="flex shrink-0 items-center gap-5">
            <DropdownAction 
              icon={HelpIcon} 
              label="Help" 
              sublabel="02522-669393"
              content={
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">Help Center</p>
                  <div className="space-y-3">
                    <a href="#" className="block text-sm font-medium text-slate-900 hover:text-sky-600 transition">Track my order</a>
                    <a href="#" className="block text-sm font-medium text-slate-900 hover:text-sky-600 transition">Return Policy</a>
                    <a href="#" className="block text-sm font-medium text-slate-900 hover:text-sky-600 transition">Contact Us: 02522-669393</a>
                    <Button as={Link} to="/products" variant="secondary" size="sm" className="w-full mt-2">Browse FAQs</Button>
                  </div>
                </div>
              }
            />
            
            <DropdownAction 
              icon={ProjectsIcon} 
              label="My Projects" 
              content={
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">Recent Projects</p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-5 h-5 text-slate-400"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16" strokeWidth="2"/></svg>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">Embroidered Cap Design</p>
                        <p className="text-[11px] text-slate-500">Edited 2 hours ago</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-5 h-5 text-slate-400"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16" strokeWidth="2"/></svg>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">Company Logo V1</p>
                        <p className="text-[11px] text-slate-500">Edited yesterday</p>
                      </div>
                    </div>
                    <Button as={Link} to="/projects" variant="secondary" size="sm" className="w-full mt-2">View all projects</Button>
                  </div>
                </div>
              }
            />
            
            <DropdownAction 
              icon={HeartIcon} 
              label="My Favorites" 
              content={
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">Wishlist</p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <img src="https://placehold.co/80x80/f8fafc/94a3b8?text=Card" alt="Business Card" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">Standard Business Card</p>
                        <p className="text-[11px] text-slate-500">Starts at ₹200</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <img src="https://placehold.co/80x80/f8fafc/94a3b8?text=Shirt" alt="Custom T-Shirt" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">Custom T-Shirt - Black</p>
                        <p className="text-[11px] text-slate-500">Starts at ₹550</p>
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Button as={Link} to="/wishlist" variant="secondary" size="sm" className="w-full">Open wishlist</Button>
                      <Button as={Link} to="/saved-designs" variant="secondary" size="sm" className="w-full">Saved designs</Button>
                    </div>
                  </div>
                </div>
              }
            />
            {isAuthenticated ? (
              <div ref={profileMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((current) => !current)}
                  className="group relative flex flex-col items-center gap-1 text-slate-900 transition hover:text-[#006AFF]"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition group-hover:border-[#006AFF] group-hover:bg-sky-50 group-hover:text-[#006AFF]">
                    <ProfileIcon />
                  </span>
                  <span className="pointer-events-none absolute top-full mt-2 flex flex-col items-center opacity-0 transition-opacity group-hover:opacity-100 z-[60]">
                    <span className="whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-medium text-white shadow-xl">Profile</span>
                    <span className="h-2 w-2 -translate-y-1 rotate-45 bg-slate-900" />
                  </span>
                </button>

                {profileOpen ? (
                  <div className="absolute right-0 top-[calc(100%+16px)] z-[70] w-64 rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_30px_70px_rgba(15,23,42,0.15)]">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Account</p>
                    <div className="mt-4 flex flex-col">
                      <p className="text-lg font-bold text-slate-950">Hi, {user?.name || 'User'}</p>
                      <p className="text-xs font-medium text-slate-500">role: {user?.role || 'Guest'}</p>
                    </div>
                    <div className="mt-4 border-t border-slate-200 pt-4">
                      {user?.role === 'ADMIN' ? (
                        <Button as={Link} to="/admin" variant="secondary" className="mb-2 w-full">
                          Admin dashboard
                        </Button>
                      ) : null}
                      {user?.role === 'SELLER' ? (
                        <Button as={Link} to="/seller" variant="secondary" className="mb-2 w-full">
                          Seller dashboard
                        </Button>
                      ) : null}
                      <Button as={Link} to="/saved-designs" variant="secondary" className="mb-2 w-full">
                        Saved designs
                      </Button>
                      <Button
                        variant="secondary"
                        className="w-full"
                        onClick={() => {
                          setProfileOpen(false);
                          logout();
                        }}
                      >
                        Logout
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <Link to="/login" className="flex items-center gap-2 text-slate-900 transition hover:text-slate-600">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800">
                  <ProfileIcon />
                </span>
                <span className="text-sm">Sign in</span>
              </Link>
            )}
            <DropdownAction 
              icon={CartIcon} 
              label="Cart" 
              content={
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-3">Your Cart</p>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src="https://placehold.co/80x80/f8fafc/94a3b8?text=Cap" alt="Cap" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                        <div className="min-w-0 pr-2">
                          <p className="text-sm font-medium text-slate-900 truncate">Embroidered Cap</p>
                          <p className="text-[11px] text-slate-500">Qty: 10</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-slate-900 shrink-0">₹2,000</span>
                    </div>
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-3 min-w-0">
                        <img src="https://placehold.co/80x80/f8fafc/94a3b8?text=Card" alt="Business Card" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                        <div className="min-w-0 pr-2">
                          <p className="text-sm font-medium text-slate-900 truncate">Standard Visiting Card</p>
                          <p className="text-[11px] text-slate-500">Qty: 100</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-slate-900 shrink-0">₹200</span>
                    </div>
                    <div className="flex justify-between items-center py-2">
                      <span className="text-sm font-semibold text-slate-700">Subtotal</span>
                      <span className="text-sm font-bold text-slate-900">₹2,200</span>
                    </div>
                    <Button as={Link} to="/cart" size="sm" className="w-full bg-[#0099cc] hover:bg-[#0088b3] text-white">Checkout</Button>
                  </div>
                </div>
              }
            />
          </div>
        </div>

        <div 
          ref={menuRef} 
          className="relative"
          onMouseLeave={() => setMenuOpen(false)}
        >
          <div className="flex items-center justify-center gap-8 overflow-x-auto border-b border-slate-200 pb-1 text-sm">
            {catalogTabs.map((tab) => (
              <button
                key={tab.slug}
                type="button"
                onClick={() => {
                  setActiveTab(tab.slug);
                  setMenuOpen(true);
                }}
                onMouseEnter={() => {
                  setActiveTab(tab.slug);
                  setMenuOpen(true);
                }}
                className={`border-b-2 px-1 py-3 font-medium whitespace-nowrap transition ${
                  activeTab === tab.slug && menuOpen
                    ? 'border-slate-900 text-slate-950'
                    : 'border-transparent text-slate-700 hover:border-slate-300 hover:text-slate-950'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setActiveTab('more');
                setMenuOpen((current) => !current);
              }}
              onMouseEnter={() => {
                setActiveTab('more');
                setMenuOpen(true);
              }}
              className={`inline-flex items-center gap-2 border-b-2 px-1 py-3 font-medium whitespace-nowrap transition ${
                activeTab === 'more' && menuOpen
                  ? 'border-slate-900 text-slate-950'
                  : 'border-transparent text-slate-700 hover:border-slate-300 hover:text-slate-950'
              }`}
            >
              <MenuIcon />
              Expandable
            </button>
          </div>

          {menuOpen ? (
            <div className="absolute left-0 right-0 z-50 mt-3 rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_24px_60px_rgba(15,23,42,0.12)]">
              {activeTab === 'more' ? (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {extraCategories.length ? (
                    extraCategories.map((category) => (
                      <Link
                        key={category.id || category.slug}
                        to={`/product/${category.slug}`}
                        className="rounded-[22px] border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        <p className="text-sm font-semibold text-slate-950">{category.name}</p>
                        <p className="mt-1 text-sm text-slate-500">{category.description || 'Seller-defined catalog category'}</p>
                      </Link>
                    ))
                  ) : (
                    <div className="rounded-[22px] border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                      Seller-defined categories will appear here once they are added.
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-500">Selected category</p>
                        <h3 className="mt-2 text-2xl font-semibold text-slate-950">{activeMeta.title}</h3>
                        <p className="mt-2 text-sm text-slate-600">{activeMeta.shortDescription}</p>
                      </div>
                      <Link
                        to={`/product/${activeTab}`}
                        className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        Open category
                      </Link>
                    </div>

                    <div className="mt-6 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                      {activeShapes.slice(0, 6).map((shape) => (
                        <Link
                          key={shape.id}
                          to={`/product/${activeTab}/${shape.slug}`}
                          className="rounded-[20px] border border-slate-200 p-3 transition hover:border-slate-300 hover:bg-slate-50"
                        >
                          <p className="text-sm font-medium text-slate-950">{shape.name}</p>
                          <p className="mt-1 text-xs text-slate-500">{shape.description || 'Seller-defined shape'}</p>
                        </Link>
                      ))}
                      {!activeShapes.length ? (
                        <div className="col-span-full grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8 mt-2">
                          <div>
                            <h4 className="font-semibold text-slate-900 mb-3 text-sm">Popular Choices</h4>
                            <ul className="space-y-2.5 text-[13px] text-slate-600">
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Standard Size</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Premium Quality</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Custom Dimensions</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Bulk Orders</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Eco-Friendly Option</Link></li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-900 mb-3 text-sm">Premium Materials</h4>
                            <ul className="space-y-2.5 text-[13px] text-slate-600">
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Glossy Finish</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Matte Finish</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Cardstock (300 GSM)</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Tear-Resistant</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Textured Paper</Link></li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-900 mb-3 text-sm">Specialty Prints</h4>
                            <ul className="space-y-2.5 text-[13px] text-slate-600">
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Spot UV Coating</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Gold Foil Embossing</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Metallic Finish</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Raised Printing</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Die-Cut Shapes</Link></li>
                            </ul>
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-900 mb-3 text-sm">Accessories & More</h4>
                            <ul className="space-y-2.5 text-[13px] text-slate-600">
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Design Services</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Logo Maker</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">QR Code Generator</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Display Stands</Link></li>
                              <li><Link to={`/product/${activeTab}`} className="hover:text-blue-600 hover:underline">Packaging Envelopes</Link></li>
                            </ul>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>

                    <div className="grid gap-4">
                    <div className="group overflow-hidden rounded-[24px] bg-slate-50">
                      <img src={activeMeta.heroImage} alt={activeMeta.title} className="h-52 w-full object-cover transition duration-500 group-hover:scale-105" />
                    </div>
                    <div className="grid gap-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-500">Quick links</p>
                      <Link
                        to={`/product/${activeTab}`}
                        className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        Browse templates
                      </Link>
                      <Link
                        to="/cart"
                        className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                      >
                        View cart
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              <div className="mt-6 rounded-b-[24px] bg-slate-50 px-4 py-4 text-sm font-medium text-slate-900">
                <Link to={activeTab === 'more' ? '/products' : `/product/${activeTab}`} className="inline-flex items-center gap-2">
                  <span>See all {activeTab === 'more' ? 'categories' : activeMeta.title.toLowerCase()}</span>
                  <ArrowIcon />
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
