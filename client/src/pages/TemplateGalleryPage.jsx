import { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CatalogBreadcrumb from '../components/CatalogBreadcrumb';
import LoadingScreen from '../common/LoadingScreen';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getTemplatesByProduct, getShapesByCategory } from '../services/productService';
import { openCanvaDesign } from '../services/canvaService';
import {
  getCategoryMeta,
  getDemoProductById,
  getDemoShapesByCategory,
  getDemoTemplatesByProductId,
  mergeCatalogItems,
  mergeShapes,
} from '../data/vistaprintCatalog';

function HeartButton() {
  return (
    <span
      aria-label="Save template"
      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow-[0_12px_24px_rgba(15,23,42,0.14)]"
    >
      ♡
    </span>
  );
}

export default function TemplateGalleryPage() {
  const { category, shape, productId } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const meta = getCategoryMeta(category);

  useDocumentTitle('Browse Templates');

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFinish, setSelectedFinish] = useState('');
  const [shapeData, setShapeData] = useState(null);
  const [launchingTemplateId, setLaunchingTemplateId] = useState('');

  // Make it yours state
  const [makeItYours, setMakeItYours] = useState(true);
  const [uploadedLogo, setUploadedLogo] = useState('https://api.dicebear.com/7.x/bottts/svg?seed=wolf');
  const [companyName, setCompanyName] = useState('sandesh');
  const [fullName, setFullName] = useState('aarzoo');
  
  // Filter state
  const [filters, setFilters] = useState({
    color: '',
    orientation: 'horizontal',
    corners: [],
    stock: [],
  });

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const demoShapes = getDemoShapesByCategory(category);
        const liveShapes = await getShapesByCategory(category).then((data) => data.shapes || []).catch(() => []);
        const currentShape = mergeShapes(demoShapes, liveShapes).find((item) => item.slug === shape) || null;
        const demoTemplates = getDemoTemplatesByProductId(productId);
        const templateResponse = currentShape
          ? await getTemplatesByProduct(productId, { shapeId: currentShape.id }).catch(() => ({ templates: [] }))
          : { templates: [] };

        if (!active) return;

        setShapeData(currentShape || getDemoProductById(productId)?.shape || null);
        setTemplates(mergeCatalogItems(demoTemplates, templateResponse.templates || [], 'id'));
        setError('');
      } catch (requestError) {
        if (active) {
          setShapeData(getDemoProductById(productId)?.shape || null);
          setTemplates(getDemoTemplatesByProductId(productId));
          setError('');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [category, productId, shape]);

  const finishOptions = useMemo(() => {
    const items = templates
      .map((template) => template.finish?.name || '')
      .filter(Boolean);

    return Array.from(new Set(items));
  }, [templates]);

  const filteredTemplates = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return templates.filter((template) => {
      const matchesSearch =
        !term ||
        [template.name, template.finish?.name, template.shape?.name]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(term);

      const matchesFinish = !selectedFinish || template.finish?.name === selectedFinish;

      return matchesSearch && matchesFinish;
    });
  }, [templates, searchTerm, selectedFinish]);

  async function handleTemplateLaunch(template) {
    const localFallback = () =>
      navigate(`/editor/${productId}`, {
        state: {
          productId,
          selectedTemplate: {
            title: template.name,
            image: template.thumbnailUrl,
          },
        },
      });

    setLaunchingTemplateId(template.id);

    try {
      await openCanvaDesign({
        productType: category === 'visiting-cards' ? 'CARD' : 'POSTER',
        title: template.name,
        onDesignPublish: async (exportUrl) => {
          navigate(`/editor/${productId}`, {
            state: {
              productId,
              selectedTemplate: {
                title: template.name,
                image: exportUrl,
              },
            },
          });
        },
      });
    } catch (launchError) {
      localFallback();
    } finally {
      setLaunchingTemplateId('');
    }
  }

  if (loading) {
    return <LoadingScreen label="Loading templates" />;
  }

  return (
    <div className="space-y-8">
      <CatalogBreadcrumb
        items={[
          { label: 'Home', to: '/' },
          { label: meta.title, to: `/product/${category}` },
          { label: shapeData?.name || shape, to: `/product/${category}/${shape}` },
          { label: 'Template Gallery' },
        ]}
      />

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">Template Gallery</h1>
            <p className="mt-3 text-base leading-7 text-slate-600">Browse seller templates filtered by the selected product and shape.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/product/${category}/${shape}/${productId}`)}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Back to product
          </button>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <label className="flex items-center gap-3 rounded-[24px] border border-slate-200 bg-white px-4 py-3 shadow-[0_12px_30px_rgba(15,23,42,0.04)]">
            <span className="text-slate-400">Search templates</span>
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full bg-transparent text-sm outline-none"
              placeholder="Search templates"
            />
          </label>
          <div className="flex items-center gap-3">
            <div className="rounded-[24px] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-[0_12px_30px_rgba(15,23,42,0.04)]">
              {filteredTemplates.length} results
            </div>
            <button type="button" className="rounded-full border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700">
              Favourites
            </button>
          </div>
        </div>
      </section>

      {error ? <div className="rounded-[28px] border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">{error}</div> : null}

      <section className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="h-fit rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_30px_rgba(15,23,42,0.05)]">
          <div className="space-y-4">
            <label className="flex items-center justify-between rounded-[20px] bg-sky-50 px-4 py-3 text-sm text-slate-900 font-semibold border border-sky-100 cursor-pointer">
              <span>Make it yours</span>
              <input 
                type="checkbox" 
                checked={makeItYours}
                onChange={(e) => setMakeItYours(e.target.checked)}
                className="h-4 w-4 accent-[#006AFF]" 
              />
            </label>

            {makeItYours && (
              <div className="space-y-4 px-1">
                <p className="text-[13px] text-slate-600">Add your own text and images.</p>
                <details className="group" open>
                  <summary className="flex cursor-pointer items-center justify-between font-semibold text-slate-900 outline-none list-none">
                    <span>Images</span>
                    <span className="text-slate-400 group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="h-[60px] w-[60px] shrink-0 overflow-hidden rounded-[12px] bg-slate-100 border border-slate-200 p-1 shadow-sm">
                      {uploadedLogo ? (
                        <img src={uploadedLogo} alt="Logo" className="h-full w-full object-contain rounded-[8px] bg-white" />
                      ) : null}
                    </div>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => setUploadedLogo(event.target.result);
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <button 
                      type="button" 
                      className="flex-1 rounded-[12px] border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Change image
                    </button>
                  </div>
                </details>

                <details className="group" open>
                  <summary className="flex cursor-pointer items-center justify-between font-semibold text-slate-900 outline-none list-none mt-6">
                    <span>Text</span>
                    <span className="text-slate-400 group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <div className="mt-5 space-y-4">
                    <div className="relative">
                      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[11px] font-medium text-slate-500">Company Name</label>
                      <input 
                        type="text" 
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="w-full rounded-[12px] border border-slate-300 bg-white px-3 py-2.5 text-[14px] text-slate-900 outline-none focus:border-[#006AFF]" 
                      />
                    </div>
                    <div className="relative">
                      <label className="absolute -top-2.5 left-3 bg-white px-1 text-[11px] font-medium text-slate-500">Full Name</label>
                      <input 
                        type="text" 
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-[12px] border border-slate-300 bg-white px-3 py-2.5 text-[14px] text-slate-900 outline-none focus:border-[#006AFF]" 
                      />
                    </div>
                  </div>
                </details>
                
                <div className="pt-2">
                  <a href="#" className="text-[13px] text-slate-600 underline decoration-slate-300 underline-offset-4 hover:text-slate-900">Sign in</a> <span className="text-[13px] text-slate-600">to use your Brand Kit</span>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 mt-6">
              <p className="mb-4 text-[15px] font-semibold text-slate-900 px-1">Filter By</p>
              <div className="space-y-0">
                <details className="group border-b border-slate-200 py-4 first:pt-0" open>
                  <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-slate-900 outline-none list-none px-1">
                    <span>Design colour</span>
                    <span className="text-slate-400 group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <div className="mt-5 flex flex-wrap gap-3 px-1 pb-2">
                    {['#0000FF', '#008000', '#FFFF00', '#FFA500', '#FF0000', '#808080', '#FFFFFF', '#000000', '#8B4513', '#F5DEB3', '#800080', '#FFC0CB'].map((color) => (
                      <button 
                        key={color} 
                        className={`h-5 w-5 rounded-full border border-slate-300 shadow-sm transition hover:scale-110 ${filters.color === color ? 'ring-2 ring-offset-1 ring-[#006AFF]' : ''}`} 
                        style={{ backgroundColor: color }} 
                        onClick={() => setFilters(f => ({ ...f, color: f.color === color ? '' : color }))}
                      />
                    ))}
                  </div>
                </details>

                <details className="group border-b border-slate-200 py-4" open>
                  <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-slate-900 outline-none list-none px-1">
                    <span>Product Orientation</span>
                    <span className="text-slate-400 group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <div className="mt-5 space-y-4 px-1 pb-2">
                    {['Horizontal', 'Vertical'].map(opt => (
                      <label key={opt} className="flex items-center gap-3 cursor-pointer">
                        <input 
                          type="radio" 
                          name="orientation" 
                          checked={filters.orientation === opt.toLowerCase()}
                          onChange={() => setFilters(f => ({ ...f, orientation: opt.toLowerCase() }))}
                          className="h-4 w-4 text-[#006AFF] focus:ring-[#006AFF]" 
                        />
                        <span className="text-[14px] text-slate-700">{opt}</span>
                      </label>
                    ))}
                  </div>
                </details>

                <details className="group border-b border-slate-200 py-4" open>
                  <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-slate-900 outline-none list-none px-1">
                    <span>Corners</span>
                    <span className="text-slate-400 group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <div className="mt-5 space-y-4 px-1 pb-2">
                    {['Standard', 'Rounded'].map(opt => (
                      <label key={opt} className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-[#006AFF] focus:ring-[#006AFF]" />
                        <span className="text-[14px] text-slate-700">{opt}</span>
                      </label>
                    ))}
                  </div>
                </details>

                <details className="group py-4" open>
                  <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold text-slate-900 outline-none list-none px-1">
                    <span>Stock</span>
                    <span className="text-slate-400 group-open:rotate-180 transition-transform">▾</span>
                  </summary>
                  <div className="mt-5 space-y-4 px-1 pb-2">
                    {['Standard Glossy', 'Standard Matte', 'Premium Glossy (Laminated)', 'Premium Matte (Laminated)', 'Premium Plus Glossy'].map(opt => (
                      <label key={opt} className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-[#006AFF] focus:ring-[#006AFF]" />
                        <span className="text-[14px] text-slate-700">{opt}</span>
                      </label>
                    ))}
                  </div>
                </details>
              </div>
            </div>
          </div>
        </aside>

        <div className="space-y-4">
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <button
              type="button"
              onClick={() => navigate(`/editor/${productId}`, { state: { productId } })}
              className="overflow-hidden rounded-[28px] border border-dashed border-slate-300 bg-white p-5 text-left shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,23,42,0.1)]"
            >
              <div className="flex h-full min-h-[240px] flex-col justify-between rounded-[22px] bg-slate-50 p-4">
                <div className="text-5xl text-[#006AFF]">+</div>
                <div>
                  <p className="text-lg font-semibold text-slate-950">Upload your own design</p>
                  <p className="mt-1 text-sm text-slate-600">100 for ₹200.00</p>
                </div>
              </div>
            </button>

            {filteredTemplates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => handleTemplateLaunch(template)}
                disabled={launchingTemplateId === template.id}
                className="group overflow-hidden rounded-[28px] border border-slate-200 bg-white text-left shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(15,23,42,0.1)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-50 p-4">
                  <div className="absolute inset-0 z-0">
                     <img src={template.thumbnailUrl} alt={template.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  </div>
                  
                  {makeItYours && (companyName || fullName || uploadedLogo) ? (
                    <div className="absolute inset-4 z-10 rounded-[4px] overflow-hidden shadow-md" style={{ background: template.name.includes('Minimal') ? '#ffffff' : template.name.includes('Rounded') ? '#f0f9ff' : '#111827' }}>
                      {/* Dynamic Layout Based on Template Index */}
                      {template.id.endsWith('1') || template.name.includes('Minimal') ? (
                         <div className="flex flex-col items-center justify-center h-full text-center p-4">
                           {uploadedLogo && <img src={uploadedLogo} className="h-8 w-8 mb-2 object-contain bg-white rounded-md p-0.5 shadow-sm" alt="logo" />}
                           {fullName && <p className="text-[9px] text-[#d4af37] tracking-[0.2em] uppercase font-medium">{fullName}</p>}
                           <div className="w-16 h-[1px] bg-[#d4af37]/40 my-1.5" />
                           {companyName && <p className="text-[14px] font-serif italic text-white" style={{ color: template.name.includes('Minimal') ? '#111827' : '#d4af37' }}>{companyName}</p>}
                         </div>
                      ) : template.id.endsWith('2') || template.name.includes('Glossy') ? (
                         <div className="flex flex-col w-full h-full p-4 justify-between bg-white/95">
                           <div className="flex justify-between items-start">
                             <div className="flex items-center gap-2">
                               {uploadedLogo && <img src={uploadedLogo} className="h-6 w-6 object-contain rounded-sm" alt="logo" />}
                               {companyName && <p className="text-[12px] font-medium text-blue-900 tracking-wide">{companyName}</p>}
                             </div>
                           </div>
                           <div className="flex justify-between items-end border-t border-slate-200 pt-2">
                             <div className="space-y-0.5">
                               <div className="h-1 w-12 bg-slate-200 rounded"></div>
                               <div className="h-1 w-8 bg-slate-200 rounded"></div>
                             </div>
                             {fullName && <p className="text-[10px] font-medium text-slate-700">{fullName}</p>}
                           </div>
                         </div>
                      ) : (
                         <div className="flex h-full bg-teal-50">
                           <div className="w-1/3 bg-teal-800 h-full flex items-center justify-center p-2">
                             {uploadedLogo && <img src={uploadedLogo} className="h-10 w-10 object-contain rounded-full border border-teal-600/50 p-1 bg-white/10" alt="logo" />}
                           </div>
                           <div className="w-2/3 h-full p-4 flex flex-col justify-center">
                             {companyName && <p className="text-[13px] font-serif text-teal-950">{companyName}</p>}
                             {fullName && <p className="text-[8px] text-teal-700 uppercase tracking-widest mt-0.5">{fullName}</p>}
                             <div className="mt-3 space-y-1">
                               <div className="h-1 w-16 bg-teal-200/50 rounded"></div>
                               <div className="h-1 w-12 bg-teal-200/50 rounded"></div>
                             </div>
                           </div>
                         </div>
                      )}
                    </div>
                  ) : null}

                  <div className="absolute right-4 top-4 z-20">
                    <HeartButton />
                  </div>
                  {launchingTemplateId === template.id ? (
                    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-white/80 p-4 text-center backdrop-blur-sm">
                      <p className="text-sm font-bold text-slate-950">Opening Canva...</p>
                      <button 
                        type="button" 
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/editor/${productId}`, {
                            state: {
                              productId,
                              selectedTemplate: { title: template.name, image: template.thumbnailUrl },
                            },
                          });
                        }}
                        className="mt-3 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-lg transition hover:bg-slate-800"
                      >
                        Use local editor instead
                      </button>
                    </div>
                  ) : null}
                </div>
                <div className="space-y-3 p-5">
                  <div>
                    <p className="text-base font-semibold text-slate-950">{template.name}</p>
                    <p className="mt-1 text-sm text-slate-500">100 for ₹200.00</p>
                  </div>
                  {template.colorVariants?.length ? (
                    <div className="flex gap-1">
                      {template.colorVariants.map((color, index) => (
                        <span key={`${color}-${index}`} className="h-3 w-3 rounded-full border border-slate-200 bg-slate-300" title={color} />
                      ))}
                    </div>
                  ) : null}
                </div>
              </button>
            ))}
          </div>

          {!filteredTemplates.length ? (
            <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-600">
              No templates found. Try adjusting your filters.
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
