/*
 * In-memory rate limiting (per server instance). Good enough while there is one instance; on serverless
 * or several instances move the counters to a shared store (Redis / the database) later.
 */
const store = (globalThis.__jssRateLimit ||= new Map());

function prune(now) {
  if (store.size < 5000) return;
  for (const [k, v] of store) if (v.resetAt <= now && v.lockedUntil <= now) store.delete(k);
}

/** Fixed window: allow `max` calls per `windowMs` for this key. Returns { ok, retryAfter (seconds) }. */
export function hit(key, { max, windowMs }) {
  const now = Date.now();
  prune(now);
  let e = store.get(key);
  if (!e || e.resetAt <= now) { e = { count: 0, resetAt: now + windowMs, lockedUntil: 0 }; store.set(key, e); }
  e.count += 1;
  return e.count <= max ? { ok: true, retryAfter: 0 } : { ok: false, retryAfter: Math.ceil((e.resetAt - now) / 1000) };
}

/** Lock-out after repeated failures (used for login). */
export function lockStatus(key) {
  const e = store.get(key);
  const left = e ? e.lockedUntil - Date.now() : 0;
  return left > 0 ? { locked: true, retryAfter: Math.ceil(left / 1000) } : { locked: false, retryAfter: 0 };
}

export function registerFailure(key, { maxFailures = 5, lockMs = 30_000, windowMs = 15 * 60_000 } = {}) {
  const now = Date.now();
  let e = store.get(key);
  if (!e || (e.resetAt <= now && e.lockedUntil <= now)) { e = { count: 0, resetAt: now + windowMs, lockedUntil: 0 }; store.set(key, e); }
  e.count += 1;
  if (e.count >= maxFailures) { e.lockedUntil = now + lockMs; e.count = 0; e.resetAt = now + windowMs; }
}

export function clearFailures(key) { store.delete(key); }
