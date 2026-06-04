const responseCache = new Map();
const providerCooldowns = new Map();

const DEFAULT_TIMEOUT_MS = 8000;
const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000;
const DEFAULT_RETRIES = 2;
const RATE_LIMIT_COOLDOWN_MS = 60 * 1000;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getCached(cacheKey) {
  if (!cacheKey) return null;
  const cached = responseCache.get(cacheKey);
  if (!cached) return null;
  if (Date.now() > cached.expiresAt) {
    responseCache.delete(cacheKey);
    return null;
  }
  return cached.value;
}

function setCached(cacheKey, value, ttlMs) {
  if (!cacheKey) return;
  responseCache.set(cacheKey, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

export function clearSearchRequestCache() {
  responseCache.clear();
  providerCooldowns.clear();
}

export async function fetchJsonWithRetry({
  providerName,
  url,
  options = {},
  cacheKey,
  cacheTtlMs = DEFAULT_CACHE_TTL_MS,
  retries = DEFAULT_RETRIES,
  timeoutMs = DEFAULT_TIMEOUT_MS,
}) {
  const provider = providerName || "provider";
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const cooldownUntil = providerCooldowns.get(provider) || 0;
  if (Date.now() < cooldownUntil) {
    throw new Error(`${provider} rate-limit cooldown active`);
  }

  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeout);

      const text = await res.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = {};
      }

      if (!res.ok) {
        const reason = data?.message || data?.error || text || res.statusText;
        if (res.status === 429) {
          providerCooldowns.set(provider, Date.now() + RATE_LIMIT_COOLDOWN_MS);
        }
        throw new Error(`${res.status} ${reason}`.trim());
      }

      setCached(cacheKey, data, cacheTtlMs);
      return data;
    } catch (err) {
      clearTimeout(timeout);
      lastError = err;
      if (attempt >= retries) break;
      await sleep(300 * (attempt + 1));
    }
  }

  throw lastError || new Error(`${provider} request failed`);
}
