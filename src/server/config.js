/*
 * Server configuration, read from environment variables at call time.
 *
 *   SESSION_SECRET   32+ random characters. REQUIRED in production. (Dev uses a fixed throw-away secret.)
 *   DEMO_MODE        "true" turns on demo helpers in production too: demo customer account, default admin login,
 *                    and the password-reset code is returned in the API response (there is no email service yet).
 *   ADMIN_USERNAME / ADMIN_PASSWORD   admin login. Required in production (10+ chars). In demo mode they default to admin / admin123.
 */
const DEV_SECRET = "dev-only-secret-change-me-0123456789abcdef";

export const isProduction = () => process.env.NODE_ENV === "production";

/** Demo helpers are on during development, and in production only when DEMO_MODE=true. */
export const isDemo = () => process.env.DEMO_MODE === "true" || !isProduction();

export function sessionSecret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return new TextEncoder().encode(s);
  if (isProduction()) throw new Error("SESSION_SECRET (at least 32 characters) must be set in production.");
  return new TextEncoder().encode(DEV_SECRET);
}

/** Admin credentials, or null when admin login is not configured (production without ADMIN_PASSWORD). */
export function adminCredentials() {
  const username = process.env.ADMIN_USERNAME || (isDemo() ? "admin" : "");
  const password = process.env.ADMIN_PASSWORD || (isDemo() ? "admin123" : "");
  if (!username || !password) return null;
  if (isProduction() && !isDemo() && password.length < 10) return null; // refuse weak admin passwords on a live site
  return { username, password };
}
