const STORAGE_KEY = 'kanha_recently_viewed';
const MAX_ITEMS = 12;

export const addRecentlyViewed = (productId) => {
  if (!productId) return;
  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    const filtered = existing.filter(id => id !== productId);
    const updated = [productId, ...filtered].slice(0, MAX_ITEMS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // localStorage unavailable — recently-viewed is a nice-to-have, fail silently
  }
};

export const getRecentlyViewedIds = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
};
