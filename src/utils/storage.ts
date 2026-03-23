const STORAGE_KEY = 'task-planning-dashboard';

export function loadFromStorage<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}:${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(`${STORAGE_KEY}:${key}`, JSON.stringify(data));
  } catch {
    console.error('Failed to save to localStorage');
  }
}
