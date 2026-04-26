const TOKEN_KEY = 'custom-print-token';
const RECENT_PRODUCTS_KEY = 'custom-print-recent-products';
const SAVED_DRAFTS_KEY = 'custom-print-saved-drafts';
const DESIGN_PREFIX = 'custom-print-design';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getRecentProductIds() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_PRODUCTS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function rememberRecentProduct(productId) {
  const current = getRecentProductIds().filter((id) => id !== productId);
  const updated = [productId, ...current].slice(0, 4);
  localStorage.setItem(RECENT_PRODUCTS_KEY, JSON.stringify(updated));
}

export function getSavedDrafts() {
  try {
    return JSON.parse(localStorage.getItem(SAVED_DRAFTS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveDraft(product) {
  const drafts = getSavedDrafts().filter((item) => item.id !== product.id);
  const updated = [product, ...drafts].slice(0, 4);
  localStorage.setItem(SAVED_DRAFTS_KEY, JSON.stringify(updated));
}

export function getDesignKey(productId) {
  return `${DESIGN_PREFIX}:${productId}`;
}

export function getSavedDesign(productId) {
  if (!productId) {
    return null;
  }

  try {
    return JSON.parse(localStorage.getItem(getDesignKey(productId)) || 'null');
  } catch {
    return null;
  }
}

export function saveDesign(productId, payload) {
  if (!productId) {
    return;
  }

  localStorage.setItem(
    getDesignKey(productId),
    JSON.stringify({
      ...payload,
      updatedAt: new Date().toISOString(),
    }),
  );
}
