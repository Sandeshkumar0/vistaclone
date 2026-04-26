const STORAGE_KEY = 'sellerNotifications';

function readNotifications() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeNotifications(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage failures for demo mode.
  }
}

export function addSellerNotification(notification) {
  const items = readNotifications();
  const entry = {
    id: notification?.id || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: notification?.title || 'New order received',
    message: notification?.message || '',
    createdAt: notification?.createdAt || new Date().toISOString(),
    read: false,
  };

  items.unshift(entry);
  writeNotifications(items.slice(0, 20));
  return entry;
}

export function getSellerNotifications() {
  return readNotifications();
}

export function getUnreadSellerCount() {
  return readNotifications().filter((item) => !item.read).length;
}

export function markSellerNotificationsRead() {
  const items = readNotifications().map((item) => ({ ...item, read: true }));
  writeNotifications(items);
  return items;
}
