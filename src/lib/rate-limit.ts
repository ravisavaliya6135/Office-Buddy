type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit = 10, windowMs = 60_000) {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfter: 0 };
  }
  current.count += 1;
  if (buckets.size > 5000) {
    for (const [bucketKey, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(bucketKey);
  }
  return { allowed: current.count <= limit, retryAfter: Math.ceil((current.resetAt - now) / 1000) };
}

export function requestKey(request: Request, scope: string, userId?: string) {
  if (userId) return `${scope}:${userId}`;
  const ip =
    request.headers.get("cf-connecting-ip")?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ua = request.headers.get("user-agent")?.slice(0, 64) ?? "unknown";
  return `${scope}:${ip ?? `local:${ua}`}`;
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const candidate = origin ?? referer;
  if (!candidate) {
    const secFetchSite = request.headers.get("sec-fetch-site");
    return !secFetchSite || secFetchSite === "same-origin" || secFetchSite === "none";
  }
  try {
    const expectedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || new URL(request.url).host;
    return new URL(candidate).host === expectedHost;
  } catch {
    return false;
  }
}
