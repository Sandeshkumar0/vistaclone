import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from './Button';

const CARD_TEMPLATES = [
  { id: 'classic', name: 'Classic', colors: { bg: '#FFFFFF', text: '#000000', accent: '#FFD700' } },
  { id: 'dark', name: 'Dark', colors: { bg: '#1a1a1a', text: '#FFFFFF', accent: '#0066FF' } },
  { id: 'blue', name: 'Professional', colors: { bg: '#003366', text: '#FFFFFF', accent: '#FFFFFF' } },
  { id: 'green', name: 'Modern', colors: { bg: '#00A651', text: '#FFFFFF', accent: '#FFFFFF' } },
];

export default function CardCustomizer({ onNext, productId, categorySlug, shapeSlug }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [mode, setMode] = useState('manual'); // 'manual', 'template', 'upload'
  const [companyName, setCompanyName] = useState('');
  const [userName, setUserName] = useState('');
  const [logo, setLogo] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState('classic');

  const templatesUrl = shapeSlug 
    ? `/product/${categorySlug}/${shapeSlug}/${productId}/templates`
    : `/product/${categorySlug}/${productId}/templates`;

  const handleTemplateSelect = () => {
    navigate(templatesUrl);
  };

  const handleModeSelect = (selectedMode) => {
    if (selectedMode === 'template') {
      handleTemplateSelect();
    } else if (selectedMode === 'upload') {
      fileInputRef.current?.click();
    } else {
      setMode('manual');
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setLogo(event.target.result);
      if (mode !== 'manual') {
        // If they uploaded a full design via the 'Upload' button
        onNext({ mode: 'upload', designUrl: event.target.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProceed = () => {
    onNext({
      mode: 'manual',
      companyName,
      userName,
      logo,
      templateId: selectedTemplate,
    });
  };

  const template = CARD_TEMPLATES.find((t) => t.id === selectedTemplate);

  return (
    <div className="space-y-6 rounded-[28px] border border-slate-200 bg-white p-8 shadow-[0_12px_30px_rgba(15,23,42,0.05)] transition-all">
      {/* Header & Skip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div>
          <h3 className="text-2xl font-semibold text-slate-950">How would you like to design?</h3>
          <p className="mt-1 text-sm text-slate-500">You can skip and design later using templates</p>
        </div>
        <button 
          onClick={handleTemplateSelect}
          className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition flex items-center gap-1 group"
        >
          Skip & Choose Template 
          <span className="transform group-hover:translate-x-1 transition-transform">→</span>
        </button>
      </div>

      {/* Creation Mode Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button 
          onClick={() => handleModeSelect('template')}
          className="flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border-2 border-blue-600 bg-blue-50 text-blue-900 transition hover:bg-blue-100"
        >
          <span className="text-3xl">🎨</span>
          <span className="font-semibold">Start with Template</span>
          <span className="text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded-full font-bold">Recommended</span>
        </button>
        
        <button 
          onClick={() => handleModeSelect('upload')}
          className="flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border border-slate-200 bg-white text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 relative"
        >
          <span className="text-3xl">📤</span>
          <span className="font-semibold">Upload Your Design</span>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleLogoUpload}
            className="hidden"
          />
        </button>

        <button 
          onClick={() => handleModeSelect('manual')}
          className={`flex flex-col items-center justify-center gap-3 p-6 rounded-2xl border transition ${mode === 'manual' ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'}`}
        >
          <span className="text-3xl">✍️</span>
          <span className="font-semibold">Enter Details Manually</span>
        </button>
      </div>

      {/* Manual Entry Mode */}
      {mode === 'manual' && (
        <div className="mt-8 pt-8 border-t border-slate-100 animate-fade-in-up">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
            {/* Input Section */}
            <div className="space-y-6">
              {/* Logo Upload */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-900">Logo/Image</label>
                <div className="flex items-center gap-3">
                  {logo ? (
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200">
                      <img src={logo} alt="Logo" className="h-full w-full object-cover" />
                    </div>
                  ) : (
                    <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50">
                      <span className="text-xs text-slate-400 font-medium">No image</span>
                    </div>
                  )}
                  <label className="cursor-pointer rounded-xl bg-blue-50 px-5 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 border border-blue-100">
                    Choose File
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                  </label>
                </div>
              </div>

              {/* Company Name */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-900">Company Name</label>
                <input
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Enter company name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-slate-950 focus:ring-1 focus:ring-slate-950 bg-slate-50 hover:bg-white"
                />
              </div>

              {/* User Name */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-900">Name/Title</label>
                <input
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Enter name or job title"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-slate-950 focus:ring-1 focus:ring-slate-950 bg-slate-50 hover:bg-white"
                />
              </div>

              {/* Template Selection */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-slate-900">Theme Style</label>
                <div className="flex flex-wrap gap-2">
                  {CARD_TEMPLATES.map((tmpl) => (
                    <button
                      key={tmpl.id}
                      onClick={() => setSelectedTemplate(tmpl.id)}
                      className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                        selectedTemplate === tmpl.id
                          ? 'border-slate-950 bg-slate-950 text-white shadow-md'
                          : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {tmpl.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-4 border-t border-slate-100">
                <Button 
                  onClick={handleProceed} 
                  className="w-full py-3.5 bg-[#006AFF] hover:bg-[#0054d9] text-white shadow-lg shadow-blue-600/20"
                  disabled={!companyName && !userName && !logo}
                >
                  Create & Continue
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={handleTemplateSelect} 
                  className="w-full py-3.5 border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Skip & Choose Template →
                </Button>
              </div>
            </div>

            {/* Preview Section */}
            <div className="flex items-center justify-center bg-slate-50 rounded-[24px] p-8 border border-slate-100 relative overflow-hidden">
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs font-semibold tracking-wider uppercase text-slate-400">Live Preview</span>
              </div>
              
              <div
                style={{ backgroundColor: template.colors.bg, borderColor: template.colors.accent }}
                className="aspect-[85/54] w-full max-w-sm rounded-xl border-4 p-6 shadow-2xl transition-all duration-500 ease-out"
              >
                <div className="flex h-full flex-col items-start justify-between">
                  {/* Logo */}
                  {logo ? (
                    <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg shadow-sm">
                      <img src={logo} alt="Logo" className="h-full w-full object-cover" />
                    </div>
                  ) : (
                    <div className="h-16 w-16 rounded-lg border-2 border-dashed border-opacity-30 flex items-center justify-center" style={{ borderColor: template.colors.text }}>
                      <span className="text-[10px] opacity-30 font-medium uppercase" style={{ color: template.colors.text }}>Logo</span>
                    </div>
                  )}

                  {/* Text Content */}
                  <div className="mt-auto space-y-1 w-full">
                    {companyName ? (
                      <p style={{ color: template.colors.text }} className="font-extrabold text-lg leading-tight truncate">
                        {companyName}
                      </p>
                    ) : (
                      <div className="h-5 w-3/4 rounded opacity-20 mb-2" style={{ backgroundColor: template.colors.text }}></div>
                    )}
                    
                    {userName ? (
                      <p style={{ color: template.colors.accent }} className="text-sm font-medium leading-tight truncate">
                        {userName}
                      </p>
                    ) : (
                      <div className="h-3 w-1/2 rounded opacity-20" style={{ backgroundColor: template.colors.accent }}></div>
                    )}
                    
                    {!companyName && !userName && !logo && (
                      <p style={{ color: template.colors.text }} className="text-sm opacity-50 mt-4 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center">
                        Start typing to preview
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
