/**
 * Обёртка над chrome.storage.local с запасным вариантом,
 * когда API недоступен (например, страница открыта вне расширения).
 */

export async function loadState<T>(key: string, fallback: T): Promise<T> {
  try {
    const res = await chrome.storage.local.get(key);
    return (res[key] as T | undefined) ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveState<T>(key: string, value: T): void {
  try {
    void chrome.storage.local.set({ [key]: value });
  } catch {
    // вне контекста расширения — молча пропускаем
  }
}
