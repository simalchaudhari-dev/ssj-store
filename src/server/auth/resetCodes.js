import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

/*
 * One-time password-reset codes (in memory). Stored as a hash, valid for 10 minutes, 5 wrong tries max,
 * and a new code can be requested at most once per minute per email.
 */
const codes = (globalThis.__jssResetCodes ||= new Map());
const TTL_MS = 10 * 60_000;
const RESEND_MS = 60_000;
const MAX_TRIES = 5;

const digest = (email, code) => createHash("sha256").update(`${email}:${code}`).digest();

/** Create a code for this email. Returns the code, or null when one was issued less than a minute ago. */
export function issueCode(email) {
  const now = Date.now();
  const existing = codes.get(email);
  if (existing && now - existing.issuedAt < RESEND_MS) return null;
  const code = String(randomInt(100000, 1000000));
  codes.set(email, { hash: digest(email, code), issuedAt: now, expiresAt: now + TTL_MS, tries: 0 });
  return code;
}

/** Check a code. Wrong guesses are counted; the code is burned after too many. */
export function consumeCode(email, code) {
  const e = codes.get(email);
  if (!e || e.expiresAt < Date.now()) { codes.delete(email); return false; }
  e.tries += 1;
  if (e.tries > MAX_TRIES) { codes.delete(email); return false; }
  const ok = timingSafeEqual(digest(email, code), e.hash);
  if (ok) codes.delete(email);
  return ok;
}

/*
 * Step 2 of the forgot-password flow: after the 6-digit code is verified it is exchanged for a one-time reset token
 * (valid 10 minutes), which the "choose a new password" step then sends instead of the code.
 */
const tokens = (globalThis.__jssResetTokens ||= new Map());

export function issueResetToken(email) {
  const token = randomBytes(24).toString("hex");
  tokens.set(email, { hash: digest(email, token), expiresAt: Date.now() + TTL_MS });
  return token;
}

export function consumeResetToken(email, token) {
  const e = tokens.get(email);
  if (!e || e.expiresAt < Date.now()) { tokens.delete(email); return false; }
  const ok = timingSafeEqual(digest(email, token), e.hash);
  if (ok) tokens.delete(email);
  return ok;
}
