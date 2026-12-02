// Centralized server-side provider gateway with TTL caching, timeout, retries, and explicit provenance.

export type ProviderDataOrigin = "LIVE_API" | "DELAYED" | "DEMO" | "UNAVAILABLE";

export interface ProviderEnvelope<T> {
  data: T;
  sourceName: string;
  dataOrigin: ProviderDataOrigin;
  asOf: string;
  cached: boolean;
  warning?: string;
}

interface CacheEntry<T> {
  expiresAt: number;
  value: ProviderEnvelope<T>;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();

export function getCachedEnvelope<T>(key: string): ProviderEnvelope<T> | null {
  const entry = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return { ...entry.value, cached: true };
}

export function setCachedEnvelope<T>(key: string, value: ProviderEnvelope<T>, ttlMs: number): void {
  memoryCache.set(key, {
    expiresAt: Date.now() + Math.max(1000, ttlMs),
    value: { ...value, cached: false },
  });
}

export async function fetchWithTimeoutAndRetry(
  url: string,
  options: RequestInit & { timeoutMs?: number; retries?: number; backoffMs?: number } = {}
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? 6000;
  const retries = options.retries ?? 1;
  const backoffMs = options.backoffMs ?? 250;

  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          "User-Agent": "ORBISTONE-Platform/1.0",
          ...(options.headers ?? {}),
        },
      });
      clearTimeout(timer);
      if (res.ok || attempt === retries) {
        return res;
      }
      lastError = new Error(`HTTP ${res.status}`);
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt === retries) break;
    }
    await new Promise((r) => setTimeout(r, backoffMs * (attempt + 1)));
  }

  throw lastError instanceof Error ? lastError : new Error("Upstream provider request failed");
}
