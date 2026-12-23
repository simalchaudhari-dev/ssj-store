import { NextResponse } from "next/server";
import { ZodError } from "zod";

/** Error with an HTTP status and a stable machine-readable code. */
export class ApiError extends Error {
  constructor(status, code, message, { fields, headers, details } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.headers = headers;
    this.details = details;
  }
}

const NO_STORE = { "Cache-Control": "no-store" };

/** JSON response. Auth responses are never cached. */
export const json = (data, status = 200, headers = {}) => NextResponse.json(data, { status, headers: { ...NO_STORE, ...headers } });

/** First message per field from a Zod error: { email: "Enter a valid email address" } */
function zodFields(error) {
  const fields = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}

function errorResponse(e) {
  if (e instanceof ApiError) {
    return json({ error: { code: e.code, message: e.message, ...(e.fields ? { fields: e.fields } : {}), ...(e.details ? { details: e.details } : {}) } }, e.status, e.headers);
  }
  if (e instanceof ZodError) {
    return json({ error: { code: "VALIDATION_FAILED", message: "Some fields are invalid.", fields: zodFields(e) } }, 422);
  }
  console.error("[api] unexpected error:", e);
  return json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong. Please try again." } }, 500);
}

/** Basic CSRF guard for cookie-authenticated writes: if the browser sent an Origin, it must match this host. */
function assertSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return; // non-browser clients (curl, tests, server-to-server)
  let host;
  try { host = new URL(origin).host; } catch { throw new ApiError(403, "BAD_ORIGIN", "Invalid Origin header."); }
  if (host !== request.headers.get("host")) throw new ApiError(403, "BAD_ORIGIN", "Cross-site requests are not allowed.");
}

/** Wrap a route handler: same-origin check on writes, and every error becomes a clean JSON error response. */
export function handle(fn) {
  return async (request, ctx) => {
    try {
      if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) assertSameOrigin(request);
      return await fn(request, ctx);
    } catch (e) {
      return errorResponse(e);
    }
  };
}

/** Parse + validate a JSON body with a Zod schema. */
export async function readJson(request, schema) {
  if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    throw new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Send the body as application/json.");
  }
  let body;
  try { body = await request.json(); } catch { throw new ApiError(400, "INVALID_JSON", "Request body must be valid JSON."); }
  return schema.parse(body); // a ZodError becomes a 422 in handle()
}

/** Best-effort client IP for rate limiting. */
export function clientIp(request) {
  return (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || request.headers.get("x-real-ip") || "local";
}

/** Parse + validate the URL query string (?page=2&sort=price ...) with a Zod schema. */
export function readQuery(request, schema) {
  return schema.parse(Object.fromEntries(request.nextUrl.searchParams));
}

/** Standard list envelope: { items, page, limit, total, totalPages } */
export function paged(items, total, { page = 1, limit = 20 }) {
  return { items, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

/** Route params such as /products/12: returns a positive integer, or throws 404. */
export function intParam(value, label = "Item") {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw new ApiError(404, "NOT_FOUND", `${label} not found.`);
  return n;
}
