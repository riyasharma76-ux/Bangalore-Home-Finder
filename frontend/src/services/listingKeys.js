const keyName = (id) => `listing-management-key:${id}`;
const sessionKeys = new Map();

export function savedKey(id) {
  try {
    return sessionKeys.get(String(id)) || localStorage.getItem(keyName(id)) || "";
  } catch {
    return sessionKeys.get(String(id)) || "";
  }
}

export function rememberKey(id, key) {
  sessionKeys.set(String(id), key);
  try {
    localStorage.setItem(keyName(id), key);
  } catch {
    // The key remains available on this page so the owner can save a copy.
  }
}

export function forgetKey(id) {
  sessionKeys.delete(String(id));
  try {
    localStorage.removeItem(keyName(id));
  } catch {
    // Browser storage is optional for management.
  }
}
