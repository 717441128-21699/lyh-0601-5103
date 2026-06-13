const PREFIX = 'vms_';

export function getStorageKey(key: string): string {
  return PREFIX + key;
}

export function getItem<T>(key: string, defaultValue: T | null = null): T | null {
  try {
    const raw = localStorage.getItem(getStorageKey(key));
    if (!raw) return defaultValue;
    return JSON.parse(raw) as T;
  } catch {
    return defaultValue;
  }
}

export function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(getStorageKey(key), JSON.stringify(value));
  } catch (e) {
    console.error('Storage set error:', e);
  }
}

export function removeItem(key: string): void {
  try {
    localStorage.removeItem(getStorageKey(key));
  } catch (e) {
    console.error('Storage remove error:', e);
  }
}

export function clearStorage(): void {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch (e) {
    console.error('Storage clear error:', e);
  }
}

export function ensureDataSeeded(seedKey: string, seedFn: () => void): void {
  const seeded = getItem<boolean>(seedKey);
  if (!seeded) {
    seedFn();
    setItem(seedKey, true);
  }
}
