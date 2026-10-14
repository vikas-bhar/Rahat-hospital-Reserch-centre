/**
 * Safe LocalStorage & Memory Fallback Utility
 * Prevents app crashes in private browsing mode, disabled cookie environments,
 * or when quota limits are exceeded.
 */

const memoryStore: Record<string, string> = {};

function isLocalStorageAvailable(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const testKey = '__raahat_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

const storageAvailable = isLocalStorageAvailable();

export const safeStorage = {
  getItem(key: string): string | null {
    try {
      if (storageAvailable) {
        return window.localStorage.getItem(key);
      }
      return memoryStore[key] ?? null;
    } catch (err) {
      console.warn(`[SafeStorage] Error reading "${key}":`, err);
      return memoryStore[key] ?? null;
    }
  },

  setItem(key: string, value: string): boolean {
    try {
      if (storageAvailable) {
        window.localStorage.setItem(key, value);
      }
      memoryStore[key] = value;
      return true;
    } catch (err) {
      console.warn(`[SafeStorage] Error writing "${key}", falling back to memory:`, err);
      memoryStore[key] = value;
      return false;
    }
  },

  removeItem(key: string): boolean {
    try {
      if (storageAvailable) {
        window.localStorage.removeItem(key);
      }
      delete memoryStore[key];
      return true;
    } catch (err) {
      console.warn(`[SafeStorage] Error removing "${key}":`, err);
      delete memoryStore[key];
      return false;
    }
  },

  getJSON<T>(key: string, fallback: T): T {
    try {
      const raw = this.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch (err) {
      console.warn(`[SafeStorage] Error parsing JSON for "${key}":`, err);
      return fallback;
    }
  },

  setJSON<T>(key: string, value: T): boolean {
    try {
      const serialized = JSON.stringify(value);
      return this.setItem(key, serialized);
    } catch (err) {
      console.warn(`[SafeStorage] Error serializing JSON for "${key}":`, err);
      return false;
    }
  }
};
