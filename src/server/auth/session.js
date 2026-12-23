import { SignJWT, jwtVerify } from "jose";
import { isProduction, sessionSecret } from "../config";

/*
 * Stateless sessions: a signed JWT in an httpOnly cookie. Customers and the admin use separate cookies,
 * so a customer session can never be used on admin endpoints.
 *
 * Claims: sub (user id / admin username), role ("customer" | "admin"), sv (session version).
 * Bumping a user's sessionVersion (password change / reset) signs out every other device.
 */
export const KINDS = {
  customer: { cookie: "jss_session", role: "customer", shortTtl: 24 * 60 * 60, longTtl: 30 * 24 * 60 * 60 },
  admin: { cookie: "jss_admin_session", role: "admin", shortTtl: 8 * 60 * 60, longTtl: 8 * 60 * 60 },
};

export async function createToken(kind, { sub, sv = 0, remember = false }) {
  const k = KINDS[kind];
  const ttl = remember ? k.longTtl : k.shortTtl;
  return new SignJWT({ role: k.role, sv })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(sub)
    .setIssuedAt()
    .setExpirationTime(`${ttl}s`)
    .sign(sessionSecret());
}

/** Verified claims from the request cookie, or null (missing, expired, tampered, or wrong kind). */
export async function readSession(request, kind) {
  const k = KINDS[kind];
  const token = request.cookies.get(k.cookie)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, sessionSecret(), { algorithms: ["HS256"] });
    if (payload.role !== k.role || !payload.sub) return null;
    return { sub: payload.sub, sv: payload.sv ?? 0, remember: payload.exp - payload.iat > k.shortTtl };
  } catch {
    return null;
  }
}

/** Set the session cookie on a response. remember=true makes it persistent; otherwise it ends with the browser session. */
export function setSessionCookie(response, kind, token, { remember = false } = {}) {
  const k = KINDS[kind];
  response.cookies.set(k.cookie, token, {
    httpOnly: true,
    secure: isProduction(),
    sameSite: "lax",
    path: "/",
    ...(remember ? { maxAge: k.longTtl } : {}),
  });
  return response;
}

export function clearSessionCookie(response, kind) {
  response.cookies.set(KINDS[kind].cookie, "", { httpOnly: true, secure: isProduction(), sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
