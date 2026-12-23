# Auth API

JSON over HTTP, served by the Next.js app under `/api`. Storage is **in memory for now** (users are lost when the server restarts and are not shared between serverless instances). Everything that touches storage goes through `src/server/repos/users.js`, so connecting the database later means re-implementing that one file.

## Conventions

- Send `Content-Type: application/json` on every POST / PATCH (otherwise `415`).
- Success: the resource, e.g. `{ "user": { ... } }`.
- Errors: `{ "error": { "code": "EMAIL_TAKEN", "message": "...", "fields": { "email": "..." } } }` (`fields` only for validation / conflict errors).
- Login is a **cookie**: `jss_session` (customers) or `jss_admin_session` (admin). Both are `HttpOnly`, `SameSite=Lax`, and `Secure` in production. Customer and admin cookies are separate and are not interchangeable.
- All responses are `Cache-Control: no-store`. Writes from a browser must come from the same site (`Origin` check, else `403 BAD_ORIGIN`).

## Customer endpoints

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/api/auth/register` | `name, email, phone, password` | `201 { user }` + logged in | `422` fields · `409 EMAIL_TAKEN / PHONE_TAKEN` · `429` |
| POST | `/api/auth/login` | `identifier` (email or mobile), `password`, `remember?` | `200 { user }` | `401 INVALID_CREDENTIALS` · `429` (5 wrong tries = 30 s lock) |
| POST | `/api/auth/logout` | | `200 { ok }` | |
| GET | `/api/auth/me` | | `200 { user }` | `401` |
| PATCH | `/api/auth/me` | `name, email, phone, address?, city?, pincode?` | `200 { user }` | `401` · `422` · `409` |
| POST | `/api/auth/change-password` | `currentPassword, newPassword` | `200 { user }`, other devices signed out | `401` · `422 INVALID_CURRENT_PASSWORD` |
| POST | `/api/auth/forgot-password` | `email` | `200 { message, demoCode? }` (same answer for unknown emails). The 6-digit code is **emailed over SMTP**; `demoCode` appears only when SMTP is not configured and demo mode is on | `429` |
| POST | `/api/auth/verify-code` | `email, code` | `200 { resetToken }` (one-time, 10 min; the code is used up) | `422 INVALID_CODE` |
| POST | `/api/auth/reset-password` | `email, resetToken, password` (or `email, code, password` in one step) | `200 { ok }`, all sessions signed out | `422 INVALID_CODE` |

Rules: mobile is a 10-digit Indian number starting 6-9; password is 8+ characters with a letter and a number. `remember: true` keeps the cookie for 30 days, otherwise it ends with the browser session (token valid 24 h).

## Admin endpoints

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/api/admin/auth/login` | `username, password` | `200 { admin }` (8 h) | `401` · `429` · `503 ADMIN_NOT_CONFIGURED` |
| POST | `/api/admin/auth/logout` | | `200 { ok }` | |
| GET | `/api/admin/auth/me` | | `200 { admin }` | `401` |

## Protecting other routes

```js
import { requireUser, requireAdmin } from "@/server/auth/guards";
import { handle, json } from "@/server/http";

export const GET = handle(async (request) => {
  const user = await requireUser(request);       // 401 if not logged in
  return json({ orders: [] });
});
export const POST = handle(async (request) => {
  const admin = await requireAdmin(request);     // 401 if not the admin
  ...
});
```

## Environment variables (see `.env.example`)

| Variable | Needed | Meaning |
|---|---|---|
| `SESSION_SECRET` | production | 32+ random characters used to sign sessions |
| `DEMO_MODE` | optional | `true` = demo customer `demo@jss.com / demo1234`, admin `admin / admin123` by default, reset code returned in the response |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `SMTP_SECURE?` | for OTP email | Any SMTP account (port 465 = SSL, 587 = STARTTLS). Empty = no email is sent |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | production | Admin login (password 10+ characters). Without them admin login answers `503` |

Without `DEMO_MODE`, a production server has no demo account, no default admin password, and never returns reset codes.

## Try it

```bash
curl -i -c jar.txt -H "Content-Type: application/json" \
  -d '{"identifier":"demo@jss.com","password":"demo1234"}' http://localhost:3000/api/auth/login
curl -b jar.txt http://localhost:3000/api/auth/me
```

Run the tests against a running server: `BASE_URL=http://localhost:3000 npm run test:api`
(add `STRICT_URL=...` for a production-style server started without `DEMO_MODE`).

## Not done yet (by design)

- Real database: swap `src/server/repos/users.js` for Prisma. Rate limits and reset codes are also in memory (`rateLimit.js`, `resetCodes.js`) and should move to the database / a shared store.
- Customer login on the website now uses these endpoints (`src/lib/AuthContext.js`). Orders and the cart are still browser-side.
