export const ACTIVE_ORDER_STORAGE_KEY = "aroma:active-order-id";

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readActiveOrderId(): string | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const value = storage.getItem(ACTIVE_ORDER_STORAGE_KEY)?.trim();
    return value ? value : null;
  } catch {
    return null;
  }
}

export function saveActiveOrderId(orderId: string) {
  try {
    getStorage()?.setItem(ACTIVE_ORDER_STORAGE_KEY, orderId);
  } catch {
    // localStorage can be unavailable in private browsing modes.
  }
}

export function clearActiveOrderId() {
  try {
    getStorage()?.removeItem(ACTIVE_ORDER_STORAGE_KEY);
  } catch {
    // Ignore unavailable storage.
  }
}
