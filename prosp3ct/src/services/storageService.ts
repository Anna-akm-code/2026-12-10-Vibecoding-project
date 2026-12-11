import type { ZodType } from "zod";

/** Versioned keys. Bump the version when a stored shape changes incompatibly. */
export const STORAGE_KEYS = {
  draft: "prosp3ct:v1:onboarding-draft",
  profile: "prosp3ct:v1:business-profile",
  understanding: "prosp3ct:v1:customer-understanding",
  strategy: "prosp3ct:v1:search-strategy",
  opportunities: "prosp3ct:v1:opportunities",
  saved: "prosp3ct:v1:saved",
  lastSearch: "prosp3ct:v1:last-search",
  preferences: "prosp3ct:v1:preferences",
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

let storageFailed = false;
const failureListeners = new Set<() => void>();

export function onStorageFailure(cb: () => void): () => void {
  failureListeners.add(cb);
  return () => failureListeners.delete(cb);
}

export function hasStorageFailed(): boolean {
  return storageFailed;
}

function reportFailure() {
  if (!storageFailed) {
    storageFailed = true;
    failureListeners.forEach((cb) => cb());
  }
}

/**
 * Reads a record and validates it. Invalid or corrupted data resets only that key.
 */
export function readRecord<T>(key: StorageKey, schema?: ZodType<unknown>): T | null {
  if (typeof window === "undefined") return null;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    reportFailure();
    return null;
  }
  if (raw === null) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (schema) {
      const result = schema.safeParse(parsed);
      if (!result.success) {
        removeRecord(key);
        return null;
      }
      return result.data as T;
    }
    return parsed as T;
  } catch {
    removeRecord(key);
    return null;
  }
}

export function writeRecord(key: StorageKey, value: unknown): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    reportFailure();
    return false;
  }
}

export function removeRecord(key: StorageKey): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    reportFailure();
  }
}

export function clearAllRecords(): void {
  Object.values(STORAGE_KEYS).forEach((k) => removeRecord(k));
}
