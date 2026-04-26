import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Canvas, Image as FabricImage, Rect, Textbox } from 'fabric';
import Button from '../components/Button';
import LoadingScreen from '../common/LoadingScreen';
import SectionHeading from '../common/SectionHeading';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getProductById } from '../services/productService';
import { createDesign, getMyDesigns, updateDesign } from '../services/designService';
import { getMyUploads, registerUpload } from '../services/uploadService';
import { useCartStore } from '../store/cartStore';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { exportCanvasPreview, readFileAsDataUrl } from '../editor/canvasUtils';
import { getSavedDesign, saveDesign } from '../utils/storage';
import { formatPrice } from '../utils/formatPrice';
import { getProductExperience } from '../data/catalog';
import { getDemoProductById } from '../data/vistaprintCatalog';
import { openCanvaDesign } from '../services/canvaService';

const DEFAULT_TEXT = 'Your Text Here';
const DEFAULT_FONT = 'Inter';
const DEFAULT_COLOR = '#0f172a';
const DEFAULT_BG = 'transparent';
const FONT_OPTIONS = ['Inter', 'Georgia', 'Arial', 'Trebuchet MS', 'Courier New'];
const HISTORY_LIMIT = 20;
const SNAP_THRESHOLD = 10;
const AI_SUGGESTIONS = [
  { label: 'Bold headline', text: 'Your brand, now unforgettable' },
  { label: 'Minimal copy', text: 'Simple. Clean. Premium.' },
  { label: 'Promo message', text: 'Flat 20% OFF this week' },
  { label: 'Event CTA', text: 'Scan to book your seat' },
];
const VISITING_CARD_DEFAULTS = {
  companyName: 'Company Name',
  companyMessage: 'Company Message',
  fullName: 'Full Name',
  jobTitle: 'Job Title',
  emailOther: 'Email / Other',
  addressLine1: 'Address Line 1',
  addressLine2: 'Address Line 2',
  webOther: 'Web / Other',
  phoneOther: 'Phone / Other',
};
const VISITING_CARD_LAYOUT = {
  photo: { left: 87, top: 50, width: 118, height: 160 },
  companyName: { left: 300, top: 55, width: 430, fontSize: 58, fontFamily: 'Arial', fill: '#15162a', textAlign: 'left' },
  companyMessage: { left: 300, top: 122, width: 360, fontSize: 26, fontFamily: 'Georgia', fill: '#202334', textAlign: 'left' },
  fullName: { left: 720, top: 214, width: 185, fontSize: 38, fontFamily: 'Arial', fill: '#15162a', textAlign: 'right' },
  jobTitle: { left: 744, top: 268, width: 160, fontSize: 24, fontFamily: 'Arial', fill: '#4b5563', textAlign: 'right' },
  emailOther: { left: 724, top: 305, width: 180, fontSize: 22, fontFamily: 'Arial', fill: '#4b5563', textAlign: 'right' },
  addressLine1: { left: 82, top: 378, width: 220, fontSize: 24, fontFamily: 'Georgia', fill: '#202334', textAlign: 'left' },
  addressLine2: { left: 82, top: 413, width: 220, fontSize: 24, fontFamily: 'Georgia', fill: '#202334', textAlign: 'left' },
  webOther: { left: 82, top: 449, width: 220, fontSize: 24, fontFamily: 'Georgia', fill: '#202334', textAlign: 'left' },
  phoneOther: { left: 728, top: 449, width: 176, fontSize: 24, fontFamily: 'Georgia', fill: '#202334', textAlign: 'right' },
  divider: { left: 74, top: 350, width: 840, height: 6 },
};
const VISITING_CARD_FIELD_CONTROLS = [
  { key: 'companyName', label: 'Company Name', placeholder: 'Company Name' },
  { key: 'companyMessage', label: 'Company Message', placeholder: 'Company Message' },
  { key: 'fullName', label: 'Full Name', placeholder: 'Full Name' },
  { key: 'jobTitle', label: 'Job Title', placeholder: 'Job Title' },
  { key: 'emailOther', label: 'Email / Other', placeholder: 'Email / Other' },
  { key: 'addressLine1', label: 'Address Line 1', placeholder: 'Address Line 1' },
  { key: 'addressLine2', label: 'Address Line 2', placeholder: 'Address Line 2' },
  { key: 'webOther', label: 'Web / Other', placeholder: 'Web / Other' },
  { key: 'phoneOther', label: 'Phone / Other', placeholder: 'Phone / Other' },
];
const SAMPLE_SELLER_UPLOAD = {
  id: 'sample-seller-upload',
  fileName: 'Sample seller upload',
  fileUrl: '/assets/seller-upload-placeholder.svg',
  mimeType: 'image/svg+xml',
  createdAt: new Date().toISOString(),
};

function isTextLayer(object) {
  return Boolean(object && ['textbox', 'i-text', 'text'].includes(object.type));
}

function isVisitingCardProduct(product) {
  return product?.category?.slug === 'visiting-cards';
}

function getCanvasObjectByName(canvas, name) {
  return canvas?.getObjects().find((object) => object.name === name) || null;
}

function removeCanvasObjectByName(canvas, name) {
  const object = getCanvasObjectByName(canvas, name);
  if (object) {
    canvas.remove(object);
  }
}

function ensureUniqueTemplates(items) {
  const seen = new Set();

  return items.filter((item) => {
    if (!item?.url || seen.has(item.url)) {
      return false;
    }

    seen.add(item.url);
    return true;
  });
}

function downloadTextFile(filename, content, mimeType = 'application/json') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function downloadDataUrl(filename, dataUrl) {
  const anchor = document.createElement('a');
  anchor.href = dataUrl;
  anchor.download = filename;
  anchor.click();
}

function cloneCanvasState(canvas, backgroundColor) {
  const json = canvas.toJSON();
  const objects = Array.isArray(json.objects)
    ? json.objects.filter((object) => String(object.name || '').startsWith('guide-slot-') === false)
    : json.objects;

  return {
    json: {
      ...json,
      objects,
    },
    backgroundColor,
  };
}

async function createTemplateImage(canvas, url) {
  const image = await FabricImage.fromURL(url);
  const scale = Math.max(canvas.getWidth() / image.width, canvas.getHeight() / image.height);

  image.set({
    left: canvas.getWidth() / 2,
    top: canvas.getHeight() / 2,
    originX: 'center',
    originY: 'center',
    scaleX: scale,
    scaleY: scale,
    selectable: false,
    evented: false,
    opacity: 0.96,
    name: 'template-layer',
  });

  return image;
}

async function createCanvasImage(canvas, url, options = {}) {
  const image = await FabricImage.fromURL(url);
  const frame = options.frame || null;
  const maxWidth = frame?.width || Math.min(360, canvas.getWidth() * 0.55);
  const maxHeight = frame?.height || Math.min(280, canvas.getHeight() * 0.55);
  const scale = Math.min(maxWidth / image.width, maxHeight / image.height, 1);
  const left = frame ? frame.left + frame.width / 2 : canvas.getWidth() / 2;
  const top = frame ? frame.top + frame.height / 2 : canvas.getHeight() / 2;

  image.set({
    left,
    top,
    originX: 'center',
    originY: 'center',
    scaleX: scale,
    scaleY: scale,
    cornerStyle: 'circle',
    cornerColor: '#0f172a',
    borderColor: '#0f172a',
    transparentCorners: false,
    ...options,
  });

  return image;
}

function upsertTextboxLayer(canvas, name, text, options) {
  const existing = getCanvasObjectByName(canvas, name);
  const payload = {
    ...options,
    name,
    text,
    editable: true,
    cornerStyle: 'circle',
    cornerColor: '#0f172a',
    borderColor: '#0f172a',
    transparentCorners: false,
    padding: 8,
  };

  if (existing && isTextLayer(existing)) {
    existing.set({
      ...payload,
      text,
    });
    existing.setCoords();
    return existing;
  }

  if (existing) {
    canvas.remove(existing);
  }

  const layer = new Textbox(text, payload);
  canvas.add(layer);
  return layer;
}

function removeGuideLayers(canvas) {
  canvas.getObjects()
    .filter((object) => String(object.name || '').startsWith('guide-slot-'))
    .forEach((object) => canvas.remove(object));
}

function addVisitingCardGuides(canvas) {
  removeGuideLayers(canvas);

  const guideItems = [
    {
      type: 'rect',
      name: 'guide-slot-card-base',
      left: 26,
      top: 26,
      width: 928,
      height: 568,
      fill: 'rgba(248, 250, 255, 0.92)',
      stroke: '#dbe3f0',
      strokeDashArray: [6, 6],
    },
    {
      type: 'rect',
      name: 'guide-slot-logo',
      left: VISITING_CARD_LAYOUT.photo.left,
      top: VISITING_CARD_LAYOUT.photo.top,
      width: VISITING_CARD_LAYOUT.photo.width,
      height: VISITING_CARD_LAYOUT.photo.height,
      fill: 'rgba(222, 228, 236, 0.92)',
      stroke: '#cbd5e1',
      strokeDashArray: [8, 8],
    },
    {
      type: 'textbox',
      name: 'guide-slot-logo-label',
      text: 'Your Photo or\nLogo Here',
      left: VISITING_CARD_LAYOUT.photo.left + 8,
      top: VISITING_CARD_LAYOUT.photo.top + 20,
      width: VISITING_CARD_LAYOUT.photo.width - 16,
      fontSize: 15,
      fontFamily: 'Arial',
      fill: '#334155',
      textAlign: 'left',
    },
    {
      type: 'rect',
      name: 'guide-slot-divider',
      left: VISITING_CARD_LAYOUT.divider.left,
      top: VISITING_CARD_LAYOUT.divider.top,
      width: VISITING_CARD_LAYOUT.divider.width,
      height: VISITING_CARD_LAYOUT.divider.height,
      fill: '#89a9d4',
    },
    {
      type: 'textbox',
      name: 'guide-slot-company-name',
      text: 'Company Name',
      left: VISITING_CARD_LAYOUT.companyName.left,
      top: VISITING_CARD_LAYOUT.companyName.top,
      width: VISITING_CARD_LAYOUT.companyName.width,
      fontSize: 42,
      fontFamily: 'Arial',
      fill: '#0f172a',
      textAlign: 'left',
    },
    {
      type: 'textbox',
      name: 'guide-slot-company-message',
      text: 'Company Message',
      left: VISITING_CARD_LAYOUT.companyMessage.left,
      top: VISITING_CARD_LAYOUT.companyMessage.top,
      width: VISITING_CARD_LAYOUT.companyMessage.width,
      fontSize: 26,
      fontFamily: 'Arial',
      fill: '#111827',
      textAlign: 'left',
    },
    {
      type: 'textbox',
      name: 'guide-slot-full-name',
      text: 'Full Name',
      left: VISITING_CARD_LAYOUT.fullName.left,
      top: VISITING_CARD_LAYOUT.fullName.top,
      width: VISITING_CARD_LAYOUT.fullName.width,
      fontSize: 38,
      fontFamily: 'Arial',
      fill: '#111827',
      textAlign: 'right',
    },
    {
      type: 'textbox',
      name: 'guide-slot-job-title',
      text: 'Job Title',
      left: VISITING_CARD_LAYOUT.jobTitle.left,
      top: VISITING_CARD_LAYOUT.jobTitle.top,
      width: VISITING_CARD_LAYOUT.jobTitle.width,
      fontSize: 24,
      fontFamily: 'Arial',
      fill: '#374151',
      textAlign: 'right',
    },
    {
      type: 'textbox',
      name: 'guide-slot-email-other',
      text: 'Email / Other',
      left: VISITING_CARD_LAYOUT.emailOther.left,
      top: VISITING_CARD_LAYOUT.emailOther.top,
      width: VISITING_CARD_LAYOUT.emailOther.width,
      fontSize: 22,
      fontFamily: 'Arial',
      fill: '#374151',
      textAlign: 'right',
    },
    {
      type: 'textbox',
      name: 'guide-slot-address-line-1',
      text: 'Address Line 1',
      left: VISITING_CARD_LAYOUT.addressLine1.left,
      top: VISITING_CARD_LAYOUT.addressLine1.top,
      width: VISITING_CARD_LAYOUT.addressLine1.width,
      fontSize: 24,
      fontFamily: 'Georgia',
      fill: '#202334',
      textAlign: 'left',
    },
    {
      type: 'textbox',
      name: 'guide-slot-address-line-2',
      text: 'Address Line 2',
      left: VISITING_CARD_LAYOUT.addressLine2.left,
      top: VISITING_CARD_LAYOUT.addressLine2.top,
      width: VISITING_CARD_LAYOUT.addressLine2.width,
      fontSize: 24,
      fontFamily: 'Georgia',
      fill: '#202334',
      textAlign: 'left',
    },
    {
      type: 'textbox',
      name: 'guide-slot-web-other',
      text: 'Web / Other',
      left: VISITING_CARD_LAYOUT.webOther.left,
      top: VISITING_CARD_LAYOUT.webOther.top,
      width: VISITING_CARD_LAYOUT.webOther.width,
      fontSize: 24,
      fontFamily: 'Georgia',
      fill: '#202334',
      textAlign: 'left',
    },
    {
      type: 'textbox',
      name: 'guide-slot-phone-other',
      text: 'Phone / Other',
      left: VISITING_CARD_LAYOUT.phoneOther.left,
      top: VISITING_CARD_LAYOUT.phoneOther.top,
      width: VISITING_CARD_LAYOUT.phoneOther.width,
      fontSize: 24,
      fontFamily: 'Georgia',
      fill: '#202334',
      textAlign: 'right',
    },
  ];

  guideItems.forEach((item) => {
    if (item.type === 'rect') {
      canvas.add(
        new Rect({
          left: item.left,
          top: item.top,
          width: item.width,
          height: item.height,
          rx: 6,
          ry: 6,
          fill: item.fill,
          stroke: item.stroke,
          strokeDashArray: item.strokeDashArray,
          strokeWidth: 2,
          selectable: false,
          evented: false,
          name: item.name,
        }),
      );
      canvas.add(
        new Textbox('Drop logo or photo here', {
          left: item.left,
          top: item.top + 24,
          width: item.width,
          height: item.height - 32,
          fontSize: 14,
          fontFamily: 'Arial',
          fill: '#334155',
          textAlign: 'center',
          selectable: false,
          evented: false,
          name: `${item.name}-label`,
        }),
      );
      return;
    }

    canvas.add(
      new Textbox(item.text, {
        left: item.left,
        top: item.top,
        width: item.width,
        fontSize: item.fontSize,
        fontFamily: item.fontFamily,
        fill: item.fill,
        textAlign: item.textAlign,
        editable: true,
        cornerStyle: 'circle',
        cornerColor: '#0f172a',
        borderColor: '#0f172a',
        transparentCorners: false,
        padding: 8,
        name: item.name,
        splitByGrapheme: false,
      }),
    );
  });

  canvas.requestRenderAll();
}

function syncVisitingCardLayers(canvas, fields, photoUrl) {
  if (!canvas) return;

  upsertTextboxLayer(canvas, 'card-company-name', fields.companyName, {
    left: VISITING_CARD_LAYOUT.companyName.left,
    top: VISITING_CARD_LAYOUT.companyName.top,
    width: VISITING_CARD_LAYOUT.companyName.width,
    fontSize: 58,
    fontFamily: 'Arial',
    fill: '#15162a',
    textAlign: 'left',
  });

  upsertTextboxLayer(canvas, 'card-company-message', fields.companyMessage, {
    left: VISITING_CARD_LAYOUT.companyMessage.left,
    top: VISITING_CARD_LAYOUT.companyMessage.top,
    width: VISITING_CARD_LAYOUT.companyMessage.width,
    fontSize: 26,
    fontFamily: 'Georgia',
    fill: '#202334',
    textAlign: 'left',
  });

  upsertTextboxLayer(canvas, 'card-full-name', fields.fullName, {
    left: VISITING_CARD_LAYOUT.fullName.left,
    top: VISITING_CARD_LAYOUT.fullName.top,
    width: VISITING_CARD_LAYOUT.fullName.width,
    fontSize: 38,
    fontFamily: 'Arial',
    fill: '#15162a',
    textAlign: 'right',
  });

  upsertTextboxLayer(canvas, 'card-job-title', fields.jobTitle, {
    left: VISITING_CARD_LAYOUT.jobTitle.left,
    top: VISITING_CARD_LAYOUT.jobTitle.top,
    width: VISITING_CARD_LAYOUT.jobTitle.width,
    fontSize: 24,
    fontFamily: 'Arial',
    fill: '#4b5563',
    textAlign: 'right',
  });

  upsertTextboxLayer(canvas, 'card-email-other', fields.emailOther, {
    left: VISITING_CARD_LAYOUT.emailOther.left,
    top: VISITING_CARD_LAYOUT.emailOther.top,
    width: VISITING_CARD_LAYOUT.emailOther.width,
    fontSize: 22,
    fontFamily: 'Arial',
    fill: '#4b5563',
    textAlign: 'right',
  });

  upsertTextboxLayer(canvas, 'card-address-line-1', fields.addressLine1, {
    left: VISITING_CARD_LAYOUT.addressLine1.left,
    top: VISITING_CARD_LAYOUT.addressLine1.top,
    width: VISITING_CARD_LAYOUT.addressLine1.width,
    fontSize: 24,
    fontFamily: 'Georgia',
    fill: '#202334',
    textAlign: 'left',
  });

  upsertTextboxLayer(canvas, 'card-address-line-2', fields.addressLine2, {
    left: VISITING_CARD_LAYOUT.addressLine2.left,
    top: VISITING_CARD_LAYOUT.addressLine2.top,
    width: VISITING_CARD_LAYOUT.addressLine2.width,
    fontSize: 24,
    fontFamily: 'Georgia',
    fill: '#202334',
    textAlign: 'left',
  });

  upsertTextboxLayer(canvas, 'card-web-other', fields.webOther, {
    left: VISITING_CARD_LAYOUT.webOther.left,
    top: VISITING_CARD_LAYOUT.webOther.top,
    width: VISITING_CARD_LAYOUT.webOther.width,
    fontSize: 24,
    fontFamily: 'Georgia',
    fill: '#202334',
    textAlign: 'left',
  });

  upsertTextboxLayer(canvas, 'card-phone-other', fields.phoneOther, {
    left: VISITING_CARD_LAYOUT.phoneOther.left,
    top: VISITING_CARD_LAYOUT.phoneOther.top,
    width: VISITING_CARD_LAYOUT.phoneOther.width,
    fontSize: 24,
    fontFamily: 'Georgia',
    fill: '#202334',
    textAlign: 'right',
  });

  const existingDivider = getCanvasObjectByName(canvas, 'card-divider');
  if (existingDivider) {
    existingDivider.set({
      left: VISITING_CARD_LAYOUT.divider.left,
      top: VISITING_CARD_LAYOUT.divider.top,
      width: VISITING_CARD_LAYOUT.divider.width,
      height: VISITING_CARD_LAYOUT.divider.height,
      fill: '#89a9d4',
      selectable: false,
      evented: false,
      name: 'card-divider',
    });
  } else {
    canvas.add(
      new Rect({
        left: VISITING_CARD_LAYOUT.divider.left,
        top: VISITING_CARD_LAYOUT.divider.top,
        width: VISITING_CARD_LAYOUT.divider.width,
        height: VISITING_CARD_LAYOUT.divider.height,
        fill: '#89a9d4',
        selectable: false,
        evented: false,
        name: 'card-divider',
      }),
    );
  }

  if (photoUrl) {
    removeCanvasObjectByName(canvas, 'card-logo-image');
    createCanvasImage(canvas, photoUrl, {
      name: 'card-logo-image',
      frame: VISITING_CARD_LAYOUT.photo,
      selectable: true,
    }).then((image) => {
      if (!canvas) return;
      canvas.add(image);
      canvas.bringToFront(image);
      canvas.requestRenderAll();
    });
  }
}

function readVisitingCardFields(canvas) {
  return {
    companyName: getCanvasObjectByName(canvas, 'card-company-name')?.text || VISITING_CARD_DEFAULTS.companyName,
    companyMessage: getCanvasObjectByName(canvas, 'card-company-message')?.text || VISITING_CARD_DEFAULTS.companyMessage,
    fullName: getCanvasObjectByName(canvas, 'card-full-name')?.text || VISITING_CARD_DEFAULTS.fullName,
    jobTitle: getCanvasObjectByName(canvas, 'card-job-title')?.text || VISITING_CARD_DEFAULTS.jobTitle,
    emailOther: getCanvasObjectByName(canvas, 'card-email-other')?.text || VISITING_CARD_DEFAULTS.emailOther,
    addressLine1: getCanvasObjectByName(canvas, 'card-address-line-1')?.text || VISITING_CARD_DEFAULTS.addressLine1,
    addressLine2: getCanvasObjectByName(canvas, 'card-address-line-2')?.text || VISITING_CARD_DEFAULTS.addressLine2,
    webOther: getCanvasObjectByName(canvas, 'card-web-other')?.text || VISITING_CARD_DEFAULTS.webOther,
    phoneOther: getCanvasObjectByName(canvas, 'card-phone-other')?.text || VISITING_CARD_DEFAULTS.phoneOther,
  };
}

export default function Editor() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const canvasElementRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const historyRef = useRef({ past: [], cursor: -1 });
  const previewTimerRef = useRef(null);
  const bootstrappingRef = useRef(true);
  const visitingCardInitializedRef = useRef(false);
  const { pushToast } = useToast();
  const [product, setProduct] = useState(location.state?.product || null);
  const [loading, setLoading] = useState(!location.state?.product);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('Canvas ready.');
  const [lastSavedLabel, setLastSavedLabel] = useState('');
  const [selectedDesignId, setSelectedDesignId] = useState('');
  const [uploadedAssets, setUploadedAssets] = useState([SAMPLE_SELLER_UPLOAD]);
  const [textValue, setTextValue] = useState(DEFAULT_TEXT);
  const [fontFamily, setFontFamily] = useState(DEFAULT_FONT);
  const [fontSize, setFontSize] = useState(44);
  const [textColor, setTextColor] = useState(DEFAULT_COLOR);
  const [backgroundColor, setBackgroundColor] = useState(DEFAULT_BG);
  const [cardFields, setCardFields] = useState(VISITING_CARD_DEFAULTS);
  const [cardPhotoUrl, setCardPhotoUrl] = useState('');
  const [selectedTemplateUrl, setSelectedTemplateUrl] = useState('');
  const [mockupPreview, setMockupPreview] = useState('');
  const [activeLayerLabel, setActiveLayerLabel] = useState('Nothing selected');
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [savedCount, setSavedCount] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const addItemToCart = useCartStore((state) => state.addItem);

  useDocumentTitle(product ? `${product.title || product.name} editor` : 'Editor');

  const experience = useMemo(() => {
    if (!product?.category?.slug) return null;
    return getProductExperience(product.category.slug);
  }, [product]);

  const templateOptions = useMemo(() => {
    if (!product) return [];

    const initial = [
      location.state?.selectedTemplate?.image
        ? {
            title: location.state?.selectedTemplate?.title || 'Selected template',
            url: location.state.selectedTemplate.image,
            source: 'selected',
          }
        : null,
      ...(product.images || []).map((image, index) => ({
        title: image.alt || `${product.title || 'Product'} template ${index + 1}`,
        url: image.url,
        source: 'seller',
      })),
      ...(experience?.designTemplates || []).map((template) => ({
        title: template.title,
        url: template.image,
        source: 'category',
      })),
      product.thumbnail
        ? {
            title: `${product.title || 'Product'} mockup`,
            url: product.thumbnail,
            source: 'product',
          }
        : null,
    ].filter(Boolean);

    return ensureUniqueTemplates(initial);
  }, [product, experience, location.state?.selectedTemplate?.image]);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      if (location.state?.product) {
        if (active) {
          setProduct(location.state.product);
          setLoading(false);
        }
        return;
      }

      const demoProduct = getDemoProductById(id);
      if (demoProduct) {
        if (active) {
          setProduct(demoProduct);
          setLoading(false);
        }
        return;
      }

      try {
        const data = await getProductById(id);
        if (active) {
          setProduct(data.product);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.response?.data?.message || 'Failed to load editor product.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [id, location.state]);

  useEffect(() => {
    let active = true;

    async function loadUploads() {
      if (authLoading || !isAuthenticated) {
        if (active) {
          setUploadedAssets([SAMPLE_SELLER_UPLOAD]);
        }
        return;
      }

      try {
        const data = await getMyUploads();
        if (active) {
          setUploadedAssets(data.uploads?.length ? data.uploads : [SAMPLE_SELLER_UPLOAD]);
        }
      } catch {
        if (active) {
          setUploadedAssets([SAMPLE_SELLER_UPLOAD]);
        }
      }
    }

    loadUploads();

    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated]);

  useEffect(() => {
    if (!product || !canvasElementRef.current) {
      return undefined;
    }

    let mounted = true;
    const canvas = new Canvas(canvasElementRef.current, {
      width: 980,
      height: 620,
      selection: true,
      preserveObjectStacking: true,
      backgroundColor,
    });

    fabricCanvasRef.current = canvas;

    function schedulePreview() {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = window.setTimeout(() => {
        setMockupPreview(exportCanvasPreview(canvas));
      }, 180);
    }

    function pushHistory() {
      if (bootstrappingRef.current) return;

      const snapshot = cloneCanvasState(canvas, canvas.backgroundColor || backgroundColor);
      const serialized = JSON.stringify(snapshot);
      const currentEntry = historyRef.current.past[historyRef.current.cursor];

      if (currentEntry && currentEntry.serialized === serialized) {
        return;
      }

      historyRef.current.past = historyRef.current.past.slice(0, historyRef.current.cursor + 1);
      historyRef.current.past.push({ serialized, snapshot });

      if (historyRef.current.past.length > HISTORY_LIMIT) {
        historyRef.current.past = historyRef.current.past.slice(-HISTORY_LIMIT);
      }

      historyRef.current.cursor = historyRef.current.past.length - 1;
      setSavedCount((current) => current + 1);
    }

    async function restoreSnapshot(snapshot) {
      if (!snapshot) return;

      bootstrappingRef.current = true;
      await canvas.loadFromJSON(snapshot.json);
      canvas.backgroundColor = snapshot.backgroundColor || DEFAULT_BG;
      if (product?.category?.slug === 'visiting-cards') {
        addVisitingCardGuides(canvas);
      }
      canvas.requestRenderAll();
      bootstrappingRef.current = false;
      setBackgroundColor(snapshot.backgroundColor || DEFAULT_BG);
      setMockupPreview(exportCanvasPreview(canvas));
      setStatus('History restored.');
    }

    function syncSelection() {
      const activeObject = canvas.getActiveObject();

      if (!activeObject) {
        setActiveLayerLabel('Nothing selected');
        setStatus('Canvas ready.');
        return;
      }

      setActiveLayerLabel(activeObject.type || 'Layer');

      if (isTextLayer(activeObject)) {
        setTextValue(activeObject.text || DEFAULT_TEXT);
        setFontFamily(activeObject.fontFamily || DEFAULT_FONT);
        setFontSize(activeObject.fontSize || 44);
        setTextColor(typeof activeObject.fill === 'string' ? activeObject.fill : DEFAULT_COLOR);
        setStatus('Text selected. Edit the controls or move it on the canvas.');
      } else {
        setStatus('Layer selected. Use handles to resize or rotate.');
      }
    }

    function handleObjectMoving(event) {
      if (!snapEnabled) return;

      const object = event.target;
      if (!object) return;

      const center = object.getCenterPoint();
      const objectWidth = object.getScaledWidth();
      const objectHeight = object.getScaledHeight();
      const halfWidth = objectWidth / 2;
      const halfHeight = objectHeight / 2;

      const canvasCenterX = canvas.getWidth() / 2;
      const canvasCenterY = canvas.getHeight() / 2;
      const leftEdge = center.x - halfWidth;
      const topEdge = center.y - halfHeight;
      const rightEdge = center.x + halfWidth;
      const bottomEdge = center.y + halfHeight;

      let dx = 0;
      let dy = 0;

      if (Math.abs(center.x - canvasCenterX) <= SNAP_THRESHOLD) {
        dx = canvasCenterX - center.x;
      } else if (Math.abs(leftEdge) <= SNAP_THRESHOLD) {
        dx = -leftEdge;
      } else if (Math.abs(canvas.getWidth() - rightEdge) <= SNAP_THRESHOLD) {
        dx = canvas.getWidth() - rightEdge;
      }

      if (Math.abs(center.y - canvasCenterY) <= SNAP_THRESHOLD) {
        dy = canvasCenterY - center.y;
      } else if (Math.abs(topEdge) <= SNAP_THRESHOLD) {
        dy = -topEdge;
      } else if (Math.abs(canvas.getHeight() - bottomEdge) <= SNAP_THRESHOLD) {
        dy = canvas.getHeight() - bottomEdge;
      }

      if (dx || dy) {
        object.set({
          left: object.left + dx,
          top: object.top + dy,
        });
        object.setCoords();
      }
    }

    async function bootstrapCanvas() {
      const savedLocal = getSavedDesign(product.id);

      if (savedLocal?.canvas) {
        await canvas.loadFromJSON(savedLocal.canvas);
        if (!mounted) return;
        canvas.backgroundColor = savedLocal.backgroundColor || DEFAULT_BG;
        if (product?.category?.slug === 'visiting-cards') {
          addVisitingCardGuides(canvas);
          setCardFields(readVisitingCardFields(canvas));
          visitingCardInitializedRef.current = true;
        }
        canvas.requestRenderAll();
        historyRef.current = { past: [], cursor: -1 };
        setSelectedDesignId(savedLocal.designId || '');
        setBackgroundColor(savedLocal.backgroundColor || DEFAULT_BG);
        setLastSavedLabel(savedLocal.updatedAt ? new Date(savedLocal.updatedAt).toLocaleString('en-IN') : 'Previously saved');
        setMockupPreview(savedLocal.previewImage || exportCanvasPreview(canvas));
        setStatus('Loaded the saved design from this browser.');
        bootstrappingRef.current = false;
        pushHistory();
        return;
      }

      try {
        if (authLoading || !isAuthenticated) {
          return;
        }

        const remoteData = await getMyDesigns();
        const existing = (remoteData.designs || []).find((design) => design.productId === product.id);

        if (existing?.canvasJson) {
          await canvas.loadFromJSON(existing.canvasJson);
          if (!mounted) return;
          canvas.backgroundColor = existing.canvasJson?.backgroundColor || DEFAULT_BG;
          if (product?.category?.slug === 'visiting-cards') {
            addVisitingCardGuides(canvas);
            setCardFields(readVisitingCardFields(canvas));
            visitingCardInitializedRef.current = true;
          }
          canvas.requestRenderAll();
          historyRef.current = { past: [], cursor: -1 };
          setSelectedDesignId(existing.id);
          setBackgroundColor(existing.canvasJson?.backgroundColor || DEFAULT_BG);
          setLastSavedLabel(existing.updatedAt ? new Date(existing.updatedAt).toLocaleString('en-IN') : 'Previously saved');
          setMockupPreview(existing.previewImage || exportCanvasPreview(canvas));
          setStatus('Loaded the saved design from your account.');
          bootstrappingRef.current = false;
          pushHistory();
          return;
        }
      } catch {
        // Ignore backend load errors and continue with a fresh template.
      }

      canvas.backgroundColor = DEFAULT_BG;

      if (templateOptions[0]?.url) {
        const templateLayer = await createTemplateImage(canvas, templateOptions[0].url);
        canvas.add(templateLayer);
        canvas.sendToBack(templateLayer);
        setSelectedTemplateUrl(templateOptions[0].url);
      }

      if (product?.category?.slug === 'visiting-cards') {
        addVisitingCardGuides(canvas);
        syncVisitingCardLayers(canvas, VISITING_CARD_DEFAULTS, '');
        setCardFields(VISITING_CARD_DEFAULTS);
        visitingCardInitializedRef.current = true;
        setStatus('Template loaded. Drag the highlighted text and image areas to customize.');
      } else {
        const defaultText = new Textbox(DEFAULT_TEXT, {
          left: canvas.getWidth() / 2,
          top: canvas.getHeight() / 2 + 20,
          originX: 'center',
          originY: 'center',
          fontSize: 48,
          fontFamily: 'Arial',
          fill: '#e2e8f0',
          editable: true,
          cornerStyle: 'circle',
          cornerColor: '#0f172a',
          borderColor: '#0f172a',
          transparentCorners: false,
          padding: 8,
        });
        canvas.add(defaultText);
        canvas.setActiveObject(defaultText);
        setTextValue(DEFAULT_TEXT);
        setStatus('Start by adding text, uploading an image, or choosing a template.');
      }

      canvas.requestRenderAll();
      historyRef.current = { past: [], cursor: -1 };
      setMockupPreview(exportCanvasPreview(canvas));
      bootstrappingRef.current = false;
      pushHistory();
    }

    bootstrapCanvas();

    canvas.on('selection:created', syncSelection);
    canvas.on('selection:updated', syncSelection);
    canvas.on('selection:cleared', () => {
      setActiveLayerLabel('Nothing selected');
      setStatus('Canvas ready.');
    });
    canvas.on('object:moving', handleObjectMoving);
    canvas.on('object:added', () => {
      schedulePreview();
      pushHistory();
    });
    canvas.on('object:modified', () => {
      schedulePreview();
      pushHistory();
    });
    canvas.on('object:removed', () => {
      schedulePreview();
      pushHistory();
    });

    return () => {
      mounted = false;
      window.clearTimeout(previewTimerRef.current);
      canvas.dispose();
      fabricCanvasRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product, templateOptions, authLoading, isAuthenticated]);

  useEffect(() => {
    if (!fabricCanvasRef.current) return;

    const canvas = fabricCanvasRef.current;
    canvas.backgroundColor = backgroundColor;
    canvas.requestRenderAll();
    setMockupPreview(exportCanvasPreview(canvas));
  }, [backgroundColor]);

  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !product || !isVisitingCardProduct(product) || !visitingCardInitializedRef.current) {
      return;
    }

    syncVisitingCardLayers(canvas, cardFields, cardPhotoUrl);
    canvas.requestRenderAll();
    setMockupPreview(exportCanvasPreview(canvas));
  }, [product, cardFields, cardPhotoUrl]);

  async function applyTemplate(url) {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !url) return;

    bootstrappingRef.current = true;
    const existingTemplate = canvas.getObjects().find((object) => object.name === 'template-layer');
    if (existingTemplate) {
      canvas.remove(existingTemplate);
    }

    const templateLayer = await createTemplateImage(canvas, url);
    canvas.add(templateLayer);
    canvas.sendToBack(templateLayer);
    canvas.requestRenderAll();
    setSelectedTemplateUrl(url);
    setMockupPreview(exportCanvasPreview(canvas));
    setStatus('Template updated.');
    bootstrappingRef.current = false;
    historyRef.current.past = historyRef.current.past.slice(0, historyRef.current.cursor + 1);
    historyRef.current.past.push({
      serialized: JSON.stringify(cloneCanvasState(canvas, canvas.backgroundColor || backgroundColor)),
      snapshot: cloneCanvasState(canvas, canvas.backgroundColor || backgroundColor),
    });
    historyRef.current.cursor = historyRef.current.past.length - 1;
  }

  async function addTextLayer() {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const textObject = new Textbox(textValue.trim() || DEFAULT_TEXT, {
      left: canvas.getWidth() / 2,
      top: canvas.getHeight() / 2,
      originX: 'center',
      originY: 'center',
      width: 360,
      fontSize,
      fontFamily,
      fill: textColor,
      editable: true,
      cornerStyle: 'circle',
      cornerColor: '#0f172a',
      borderColor: '#0f172a',
      transparentCorners: false,
      padding: 10,
      textAlign: 'center',
    });

    canvas.add(textObject);
    canvas.setActiveObject(textObject);
    canvas.requestRenderAll();
    setStatus('Text added. Drag it, resize it, or rotate it.');
  }

  async function applyTextStyles() {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const activeObject = canvas.getActiveObject();
    if (!isTextLayer(activeObject)) {
      setStatus('Select a text layer first.');
      return;
    }

    activeObject.set({
      text: textValue.trim() || DEFAULT_TEXT,
      fontFamily,
      fontSize,
      fill: textColor,
    });

    canvas.requestRenderAll();
    setStatus('Selected text updated.');
  }

  function deleteSelectedObject() {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const activeObject = canvas.getActiveObject();
    if (!activeObject) {
      setStatus('Select a layer to delete it.');
      return;
    }

    if (activeObject.name === 'template-layer') {
      setStatus('The template layer is locked. Choose another template instead.');
      return;
    }

    canvas.remove(activeObject);
    canvas.discardActiveObject();
    canvas.requestRenderAll();
    setStatus('Layer deleted.');
  }

  async function uploadImageToCanvas(event) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const dataUrl = await readFileAsDataUrl(file);
    await registerUpload({
      fileName: file.name,
      fileUrl: dataUrl,
      mimeType: file.type || 'image/png',
    });

    if (isVisitingCardProduct(product)) {
      setCardPhotoUrl(dataUrl);
      setStatus('Photo/logo placed in the left-side visiting-card slot.');
    } else {
      const image = await createCanvasImage(canvas, dataUrl);
      canvas.add(image);
      canvas.setActiveObject(image);
      canvas.requestRenderAll();
      setStatus('Image added to the canvas.');
    }
    setUploadedAssets((current) => [
      { id: file.name, fileName: file.name, fileUrl: dataUrl, mimeType: file.type || 'image/png' },
      ...current,
    ]);
  }

  async function handleCanvaDesign() {
    try {
      await openCanvaDesign({
        productType: product?.category?.slug?.toUpperCase().includes('CARD') ? 'CARD' : 'POSTER',
        title: product?.title ? `Canva - ${product.title}` : 'Canva design',
        onDesignPublish: async (exportUrl) => {
          const canvas = fabricCanvasRef.current;
          if (!canvas) return;
          const image = await createCanvasImage(canvas, exportUrl);
          canvas.add(image);
          canvas.setActiveObject(image);
          canvas.requestRenderAll();
          setStatus('Design imported from Canva.');
        },
      });
    } catch (err) {
      pushToast({
        title: 'Canva launch failed',
        description: err?.message || 'Canva could not be opened right now.',
        tone: 'error',
      });
    }
  }

  function deleteUploadedAsset(file) {
    setUploadedAssets((current) => [
      ...current.filter((asset) => asset.fileName !== file.name),
    ]);
  }

  async function insertAssetToCanvas(asset) {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !asset?.fileUrl) return;

    if (isVisitingCardProduct(product)) {
      setCardPhotoUrl(asset.fileUrl);
      setStatus(`${asset.fileName || 'Asset'} applied to the left-side visiting-card slot.`);
      return;
    }

    const image = await createCanvasImage(canvas, asset.fileUrl);
    canvas.add(image);
    canvas.setActiveObject(image);
    canvas.requestRenderAll();
    setStatus(`${asset.fileName || 'Asset'} added to the canvas.`);
  }

  function undo() {
    const entry = historyRef.current.past[historyRef.current.cursor - 1];
    if (!entry) return;

    historyRef.current.cursor -= 1;
    restoreHistorySnapshot(entry.snapshot);
  }

  function redo() {
    const entry = historyRef.current.past[historyRef.current.cursor + 1];
    if (!entry) return;

    historyRef.current.cursor += 1;
    restoreHistorySnapshot(entry.snapshot);
  }

  async function restoreHistorySnapshot(snapshot) {
    const canvas = fabricCanvasRef.current;
    if (!canvas || !snapshot) return;

    bootstrappingRef.current = true;
    await canvas.loadFromJSON(snapshot.json);
    canvas.backgroundColor = snapshot.backgroundColor || DEFAULT_BG;
    canvas.requestRenderAll();
    setBackgroundColor(snapshot.backgroundColor || DEFAULT_BG);
    setMockupPreview(exportCanvasPreview(canvas));
    bootstrappingRef.current = false;
  }

  function clearCanvas() {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const template = canvas.getObjects().find((object) => object.name === 'template-layer');
    canvas.getObjects()
      .filter((object) => object !== template)
      .forEach((object) => canvas.remove(object));
    canvas.setActiveObject(null);
    canvas.requestRenderAll();
    setStatus('Canvas cleared.');
  }

  function bringForward() {
    const canvas = fabricCanvasRef.current;
    const activeObject = canvas?.getActiveObject();
    if (!canvas || !activeObject) return;

    canvas.bringForward(activeObject);
    canvas.requestRenderAll();
  }

  function sendBackward() {
    const canvas = fabricCanvasRef.current;
    const activeObject = canvas?.getActiveObject();
    if (!canvas || !activeObject) return;

    canvas.sendBackwards(activeObject);
    canvas.requestRenderAll();
  }

  async function saveCurrentDesign() {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return null;

    const previewImage = exportCanvasPreview(canvas);
    const canvasJson = cloneCanvasState(canvas, backgroundColor);
    const payload = {
      productId: product.id,
      name: `${product.title || product.name} design`,
      canvasJson,
      previewImage,
      side: 'FRONT',
    };

    let savedDesign = null;

    if (!authLoading && isAuthenticated) {
      try {
        savedDesign = selectedDesignId
          ? (await updateDesign(selectedDesignId, payload)).design
          : (await createDesign(payload)).design;
        setSelectedDesignId(savedDesign?.id || selectedDesignId);
        setSavedCount((current) => current + 1);
        pushToast({
          title: 'Design saved',
          description: 'Your latest editor changes are saved locally and on the backend when available.',
        });
      } catch {
        // Local backup still works if the backend is unavailable.
      }
    }

    saveDesign(product.id, {
      canvas: canvasJson,
      previewImage,
      backgroundColor,
      selectedTemplateUrl,
      designId: savedDesign?.id || selectedDesignId || '',
      updatedAt: savedDesign?.updatedAt || new Date().toISOString(),
      product: {
        id: product.id,
        title: product.title || product.name,
        description: product.description,
        basePrice: product.basePrice || product.price,
        thumbnail: product.thumbnail || product.imageUrl,
      },
    });

    setLastSavedLabel(new Date().toLocaleString('en-IN'));
    setStatus(savedDesign ? 'Design saved to your account and local backup.' : 'Design saved locally in this browser.');
    setMockupPreview(previewImage);
    return savedDesign;
  }

  async function loadSavedDesign() {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const saved = getSavedDesign(product.id);
    if (saved?.canvas) {
      bootstrappingRef.current = true;
      await canvas.loadFromJSON(saved.canvas);
      canvas.backgroundColor = saved.backgroundColor || DEFAULT_BG;
      if (product?.category?.slug === 'visiting-cards') {
        addVisitingCardGuides(canvas);
        setCardFields(readVisitingCardFields(canvas));
        visitingCardInitializedRef.current = true;
      }
      canvas.requestRenderAll();
      setBackgroundColor(saved.backgroundColor || DEFAULT_BG);
      setMockupPreview(saved.previewImage || exportCanvasPreview(canvas));
      setStatus('Saved design reloaded.');
      bootstrappingRef.current = false;
      return;
    }

    setStatus('No saved design found for this product yet.');
  }

  async function saveAndAddToCart() {
    const savedDesign = await saveCurrentDesign();
    try {
      await addItemToCart({
        productId: product.id,
        quantity: 1,
        designId: savedDesign?.id || selectedDesignId || undefined,
      });
      pushToast({
        title: 'Added to cart',
        description: 'Your saved design is ready for checkout.',
        tone: 'success',
      });
    } catch {
      pushToast({
        title: 'Demo design saved',
        description: 'This sample product will use the editor preview until live seller data is added.',
      });
    }
    navigate('/cart');
  }

  function exportDesignJson() {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const payload = cloneCanvasState(canvas, backgroundColor);
    downloadTextFile(
      `${product.title || product.name || 'design'}.json`,
      JSON.stringify(payload, null, 2),
      'application/json',
    );
    setStatus('JSON export downloaded.');
  }

  function exportDesignPng() {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const preview = exportCanvasPreview(canvas);
    downloadDataUrl(`${product.title || product.name || 'design'}.png`, preview);
    setStatus('PNG exported.');
  }

  function applySuggestion(text) {
    setTextValue(text);
    const canvas = fabricCanvasRef.current;
    const activeObject = canvas?.getActiveObject();
    if (canvas && isTextLayer(activeObject)) {
      activeObject.set({
        text,
        fontFamily,
        fontSize,
        fill: textColor,
      });
      canvas.requestRenderAll();
      setStatus('Suggestion applied to the selected text.');
      return;
    }

    setStatus('Suggestion loaded. Click "Add text" to place it on the canvas.');
  }

  if (loading) {
    return <LoadingScreen label="Loading editor" />;
  }

  if (error) {
    return (
      <div className="rounded-[28px] border border-red-200 bg-red-50 p-6 text-sm text-red-700 shadow-soft">
        {error}
      </div>
    );
  }

  if (!product) {
    return (
      <div className="rounded-[28px] border border-line bg-white/85 p-8 shadow-soft">
        <p className="text-slate-700">Product not found.</p>
        <Button as={Link} to="/products" className="mt-4">
          Back to products
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-[#f3f4f6] flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="h-[60px] bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-20">
        <div className="flex items-center gap-6">
          <img src="/assets/vistaprint-logo.svg" alt="Vistaprint" className="h-6" onError={(e) => { e.target.style.display='none' }} />
          {/* Fallback if logo fails */}
          <span className="font-bold text-xl text-blue-600 italic tracking-tighter -ml-4" style={{ display: 'none' }}>vista<span className="font-light">print</span></span>
          <div className="h-6 w-px bg-slate-300"></div>
          <span className="text-[14px] font-semibold text-slate-800">{product.title || product.name || 'Embroidered Caps'}</span>
          <div className="flex items-center gap-1 ml-4">
            <button onClick={undo} className="p-2 text-slate-500 hover:text-slate-800 transition"><svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/></svg></button>
            <button onClick={redo} className="p-2 text-slate-500 hover:text-slate-800 transition"><svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M21 10H11a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6"/></svg></button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-2 text-[14px] font-medium text-slate-700 hover:text-slate-950 transition">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            Printing tips
          </button>
          <button onClick={() => setPreviewOpen(true)} className="flex items-center gap-2 text-[14px] font-medium text-slate-700 hover:text-slate-950 transition ml-2">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
            Preview
          </button>
          <button onClick={saveAndAddToCart} className="bg-[#66c2ff] text-slate-900 font-semibold px-5 py-2 rounded-lg hover:bg-[#5bb8f5] transition ml-2 text-[14px]">
            Next
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Tabs */}
        <div className="w-[88px] bg-white border-r border-slate-200 flex flex-col items-center py-6 gap-6 shrink-0 z-10 shadow-sm">
          {[
            { id: 'color', label: 'Material color', icon: <path strokeLinecap="round" strokeLinejoin="round" d="M20.618 5.984A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016zM12 9v2m0 4h.01"/> },
            { id: 'text', label: 'Text', icon: <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h7"/> },
            { id: 'uploads', label: 'Uploads', icon: <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/> },
            { id: 'graphics', label: 'Graphics', icon: <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/> },
            { id: 'template', label: 'Template', icon: <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"/> },
          ].map(tab => (
            <button key={tab.id} className={`flex flex-col items-center justify-center gap-1.5 w-full transition ${tab.id === 'text' ? 'text-sky-500' : 'text-slate-600 hover:text-slate-900'}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tab.id === 'text' ? 'bg-sky-100/50' : 'bg-transparent'}`}>
                <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">{tab.icon}</svg>
              </div>
              <span className="text-[11px] font-medium leading-tight text-center px-1">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Active Panel (Text) */}
        <div className="w-[340px] bg-white border border-slate-200 shadow-sm z-10 flex flex-col p-6 m-4 rounded-[16px]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[20px] font-bold text-slate-900">Text</h2>
            <button className="text-slate-600 hover:text-slate-900"><svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/></svg></button>
          </div>
          <p className="text-[13px] text-slate-500 leading-relaxed mb-6">
            Edit your text below, or click on the field you'd like to edit directly on your design.
          </p>
          
          <div className="relative mb-4">
            <input 
              type="text" 
              value={textValue} 
              onChange={(e) => {
                setTextValue(e.target.value);
                const canvas = fabricCanvasRef.current;
                const active = canvas?.getActiveObject();
                if (active && active.type === 'textbox') {
                  active.set('text', e.target.value);
                  canvas.requestRenderAll();
                }
              }}
              className="w-full border-2 border-[#66c2ff] rounded-lg pl-4 pr-10 py-2.5 text-[14px] font-medium text-slate-600 outline-none focus:ring-2 focus:ring-[#66c2ff]/20" 
            />
            <button 
              onClick={() => {
                setTextValue('');
                const canvas = fabricCanvasRef.current;
                const active = canvas?.getActiveObject();
                if (active) { canvas.remove(active); canvas.requestRenderAll(); }
              }} 
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-red-500 transition"
            >
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
          
          <button onClick={addTextLayer} className="w-full bg-[#66c2ff] text-slate-900 font-semibold rounded-lg py-3 hover:bg-[#5bb8f5] transition text-[14px]">
            New Text Field
          </button>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 bg-[#f3f4f6] relative flex items-center justify-center overflow-hidden p-8">
          <div className="relative shadow-sm bg-white overflow-hidden rounded-[12px]" style={{ width: 980, height: 620, transform: 'scale(0.85)', transformOrigin: 'center center' }}>
            {/* Background Product Image */}
            <img 
              src={product.thumbnail || product.imageUrl || '/assets/categories/default.jpg'} 
              alt="Product" 
              className="absolute inset-0 w-full h-full object-contain object-center opacity-90 pointer-events-none" 
            />
            {/* The canvas itself */}
            <canvas ref={canvasElementRef} className="block w-full h-full relative z-10" />
            
            {/* Safety Area & Bleed overlays purely for UI decoration if canvas is present */}
            <div className="absolute right-8 top-[35%] flex gap-2">
              <span className="bg-white px-2 py-0.5 rounded text-[10px] font-semibold text-slate-700 shadow-sm border border-slate-200">Safety Area</span>
              <span className="bg-white px-2 py-0.5 rounded text-[10px] font-semibold text-slate-700 shadow-sm border border-slate-200">Bleed</span>
            </div>
            {/* Left measurement line purely for UI decoration */}
            <div className="absolute left-[-24px] top-[40%] flex flex-col items-center">
              <div className="w-2 h-px bg-slate-400"></div>
              <div className="w-px h-24 bg-slate-400 my-1"></div>
              <div className="w-2 h-px bg-slate-400"></div>
              <span className="text-[10px] text-slate-500 absolute top-1/2 -translate-y-1/2 -left-8">5.04cm</span>
            </div>
          </div>
          
          {/* Zoom Controls */}
          <div className="absolute bottom-8 flex items-center bg-white rounded-full shadow-md px-4 py-2.5 gap-5 z-20">
            <button className="text-slate-600 hover:text-slate-900"><svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4"/></svg></button>
            <span className="text-[13px] font-bold text-slate-800">43%</span>
            <button className="text-slate-600 hover:text-slate-900"><svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4"/></svg></button>
            <div className="w-px h-5 bg-slate-200"></div>
            <button className="text-slate-600 hover:text-slate-900"><svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg></button>
          </div>

          <button className="absolute bottom-8 right-8 bg-[#f59e0b] text-slate-900 font-semibold px-4 py-2 rounded-[8px] shadow-lg hover:bg-[#d97706] transition flex items-center gap-2 text-[14px]">
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            Need design help?
          </button>
        </div>
      </div>
      
      {previewOpen ? (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/80 px-4 py-6 backdrop-blur-sm">
          <div className="w-full max-w-6xl overflow-hidden rounded-[32px] border border-white/10 bg-white shadow-[0_30px_90px_rgba(0,0,0,0.35)]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">Preview</p>
                <h3 className="mt-1 text-2xl font-semibold text-slate-950">{product.title || product.name}</h3>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="secondary" onClick={() => setPreviewOpen(false)}>
                  Edit
                </Button>
                <Button onClick={saveAndAddToCart}>Add to Cart</Button>
              </div>
            </div>
            <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
              <div className="bg-slate-950 p-6 flex justify-center items-center">
                <img
                  src={mockupPreview || product.thumbnail || product.imageUrl}
                  alt="Preview mockup"
                  className="max-h-full max-w-full rounded-[24px] object-contain"
                />
              </div>
              <div className="space-y-4 p-6">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Front / Back</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-950">Front</p>
                    <img
                      src={mockupPreview || product.thumbnail || product.imageUrl}
                      alt="Front preview"
                      className="mt-3 h-44 w-full rounded-[18px] object-cover"
                    />
                  </div>
                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                    <p className="text-sm font-semibold text-slate-950">Back</p>
                    <img
                      src={product.images?.[1]?.url || product.thumbnail || product.imageUrl}
                      alt="Back preview"
                      className="mt-3 h-44 w-full rounded-[18px] object-cover"
                    />
                  </div>
                </div>
                <div className="rounded-[24px] border border-slate-200 bg-white p-4 text-sm text-slate-600">
                  Your preview is ready. Send it to cart or return to edit more details.
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
