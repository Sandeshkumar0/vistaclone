import api from './api';

const CANVA_DESIGN_TYPES = {
  CARD: 'BusinessCard',
  POSTER: 'Poster',
  DEFAULT: 'Poster',
};

let canvaSDK = null;
let canvaConfigPromise = null;
let cachedCanvaApiKey = '';

export function isCanvaConfigured() {
  return Boolean(cachedCanvaApiKey);
}

export function getCachedCanvaApiKey() {
  return cachedCanvaApiKey;
}

export function resolveCanvaDesignType(productType = '') {
  return CANVA_DESIGN_TYPES[String(productType || '').toUpperCase()] || CANVA_DESIGN_TYPES.DEFAULT;
}

export async function loadCanvaConfig(forceRefresh = false) {
  if (cachedCanvaApiKey && !forceRefresh) {
    return cachedCanvaApiKey;
  }

  if (canvaConfigPromise && !forceRefresh) {
    return canvaConfigPromise;
  }

  canvaConfigPromise = api
    .get('/integrations/canva')
    .then((response) => {
      cachedCanvaApiKey = response.data?.apiKey || response.data?.canvaClientId || '';
      return cachedCanvaApiKey;
    })
    .catch((error) => {
      canvaConfigPromise = null;
      throw error;
    });

  return canvaConfigPromise;
}

export async function ensureCanvaConfigured() {
  return Boolean(await loadCanvaConfig());
}

export async function initCanvaSDK() {
  if (canvaSDK) return canvaSDK;

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://sdk.canva.com/designbutton/v2/api.js';
    script.async = true;
    script.onload = () => {
      if (window.Canva && window.Canva.DesignButton) {
        canvaSDK = window.Canva.DesignButton;
        resolve(canvaSDK);
      } else {
        reject(new Error('Canva SDK failed to load.'));
      }
    };
    script.onerror = () => reject(new Error('Canva SDK script error.'));
    document.head.appendChild(script);
  });
}

/**
 * Opens the Canva Design Button
 * @param {Object} options - { productType, designId, onDesignOpen, onDesignPublish, onDesignClose }
 */
export async function openCanvaDesign(options) {
  const canvaApiKey = await loadCanvaConfig();

  if (!canvaApiKey) {
    throw new Error('Canva is not configured on this server.');
  }

  const sdk = await initCanvaSDK();
  const canvaApi = await sdk.initialize({
    apiKey: canvaApiKey,
  });
  const designType = resolveCanvaDesignType(options.productType || options.designType);
  const designTitle = options.title || 'Untitled design';

  const editorOptions = {
    onDesignOpen: options.onDesignOpen,
    onDesignPublish: (payload) => {
      console.log('Canva Design Published:', payload);
      if (options.onDesignPublish) options.onDesignPublish(payload.exportUrl);
    },
    onDesignClose: options.onDesignClose,
    editor: {
      fileType: options.fileType || 'png',
      publishLabel: options.publishLabel || 'Publish',
    },
  };

  if (options.designId) {
    return canvaApi.editDesign({
      design: {
        id: options.designId,
      },
      editor: {
        fileType: options.fileType || 'png',
        publishLabel: options.publishLabel || 'Publish',
      },
      ...editorOptions,
    });
  }

  return canvaApi.createDesign({
    design: {
      type: designType,
      title: designTitle,
    },
    ...editorOptions,
  });
}

export async function fetchCanvaConnectKeys() {
  const response = await api.get('/integrations/canva');
  return response.data;
}
