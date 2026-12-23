# Catalogue, orders, customers and content API

Login and accounts are in [auth.md](auth.md). This file covers everything else. Same conventions: JSON, errors as `{ "error": { "code", "message", "fields?", "details?" } }`, cookies for login, `Cache-Control: no-store`.

**Storage is in memory for now** (reset on restart, not shared between serverless instances). Each resource has a repository file in `src/server/repos/`; replacing those files with Prisma is the only change needed to use Postgres.

## Lists

Every list answers `{ items, page, limit, total, totalPages }` and accepts `?page=1&limit=20` (limit 1 to 100).

## Public endpoints (no login)

| Method | Path | Notes |
|---|---|---|
| GET | `/api/shop` | name, address, phones, `delivery: { fee, freeAbove }` |
| GET | `/api/categories` | `{ items }`, each with `productCount` (visible products) |
| GET | `/api/categories/:id` | `{ category }` |
| GET | `/api/products` | `?q=&cat=&sort=featured\|newest\|name\|price\|-price\|rating` , visible products only |
| GET | `/api/products/:id` | `{ product }`, 404 if hidden |
| GET | `/api/policies`, `/api/policies/:key` | `key` = `terms` or `privacy` |
| POST | `/api/checkout/quote` | `{ items:[{productId,qty}], delivery }` gives priced lines, fee, total and `issues`. Changes nothing |

## Orders (customers and guests)

| Method | Path | Notes |
|---|---|---|
| POST | `/api/orders` | `{ items, customer:{name,phone,email?}, delivery:"home"\|"pickup", address?:{address,city,pincode}, notes?, payment }`. `payment` = `upi, card, netbanking, cod, showroom` |
| GET | `/api/orders` | login required: my orders |
| GET | `/api/orders/:id` | owner, or a guest with `?token=` / header `x-order-token`. Anyone else gets 404 |
| POST | `/api/orders/:id/cancel` | only while status is `New`; stock goes back |

How an order is created:

1. The server re-reads every product. **Prices and totals from the browser are ignored.**
2. Stock is checked and taken in one step. If anything fails, everything taken is given back and the answer is `409 CART_PROBLEM` with `error.details` (`UNAVAILABLE` or `INSUFFICIENT_STOCK` per item).
3. Delivery fee = settings fee for home delivery under the free-delivery limit, else 0.
4. Rules: `cod` only with `home`; `showroom` only with `pickup`; `home` needs an address.
5. Card numbers, UPI ids and CVV are never accepted or stored. Only the method and a status: `Pay on delivery`, `Pay at showroom`, and for online methods `Paid (demo)` in demo mode or `Pending online payment` otherwise (until a payment gateway is connected).
6. Guests receive `accessToken` once, in the response of `POST /api/orders`. Logged-in customers do not need one.

## Admin endpoints (admin login required, else 401)

| Resource | Endpoints |
|---|---|
| Dashboard | `GET /api/admin/dashboard?range=7\|30\|all` |
| Categories | `GET, POST /api/admin/categories` · `GET, PATCH, DELETE /api/admin/categories/:id` (delete = 409 while it has products) |
| Products | `GET, POST /api/admin/products` · `GET, PATCH, DELETE /api/admin/products/:id` · `POST /api/admin/products/bulk` `{ ids, action: show\|hide\|delete }` |
| Orders | `GET /api/admin/orders` (`q, status, payment=paid\|unpaid, from, to, sort`) · `GET, PATCH, DELETE /api/admin/orders/:id` |
| Customers | `GET /api/admin/customers` · `GET, PATCH, DELETE /api/admin/customers/:userId` |
| Policies | `GET /api/admin/policies` · `GET, PUT, DELETE /api/admin/policies/:key` (DELETE restores the default text) |
| Settings | `GET, PATCH /api/admin/settings` (`name, tagline, address, phones, email, hours, acceptOrders, lowStockAt, deliveryFee, freeDeliveryAbove`); `POST /api/admin/auth/change-password` changes the admin password |

Rules worth knowing:

- **PATCH changes only the fields you send.** An empty body is `422`.
- **Order status:** `New, Processing, Delivered, Cancelled`. Cancelling gives the stock back; reopening a cancelled order takes it again and answers `409 INSUFFICIENT_STOCK` if there is not enough. Orders from the demo history never touched stock, so they are skipped.
- **Payment status** (admin): `Paid, Unpaid, Refunded, Pay on delivery, Pay at showroom, Pending online payment`.
- **Customers** are registered accounts plus guests grouped by mobile number. Guests are list-only (id `phone:<number>`); accounts can be opened, edited and deleted. Deleting an account keeps its orders.
- **Products:** `image` must be an `/images/...` path, an `https://` URL, or a small PNG/JPG/WebP data URL. Deleting a product does not change old orders (they keep their own copy of name and price).
- **Policies:** `PUT` replaces the whole page: `{ title, showNotice, sections:[{ id?, heading, body }] }`. Body format: blank line = paragraph, `- ` = bullet, `**bold**`, tokens `{{shop_name}} {{address}} {{phones}}`.

## Environment and demo mode

See [auth.md](auth.md). Without `DEMO_MODE`, a production server has no demo account, no demo orders, no default admin password, and online payments stay `Pending online payment`.

## Image upload (Cloudinary)

`POST /api/admin/uploads` (admin only, `multipart/form-data`, one `file`: JPG, PNG, WebP or AVIF up to 5 MB) uploads the picture to Cloudinary and answers `201 { url, publicId, width, height }`. Every picture goes into the Cloudinary folder named by `CLOUDINARY_FOLDER` (`jss`). The returned `url` is already optimised (`f_auto,q_auto`) and is what gets saved as the product's `image`. The file type is checked from its real bytes, not from the name. `GET /api/admin/uploads` answers `{ configured }`. Without the `CLOUDINARY_*` variables the endpoint answers `503` and the admin screen falls back to keeping the picture in the browser.

Env: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (server only, never `NEXT_PUBLIC_`), `CLOUDINARY_FOLDER`.

## Running the tests

Start two throw-away servers. They must not depend on your real `.env` and must **not touch the real database**, so pass `STORAGE=memory` and the test credentials explicitly (variables set in the shell win over `.env`):

```powershell
# 1) demo-mode server
$env:SESSION_SECRET="test-secret-0123456789-abcdefghijklmnopqrstuvwxyz"
$env:STORAGE="memory"; $env:SMTP_HOST="smtp.invalid"   # no real email is sent
$env:DEMO_MODE="true"; $env:ADMIN_USERNAME="admin"; $env:ADMIN_PASSWORD="admin123"
npx next start -p 3090
# 2) strict (production-style) server, in another terminal: a too-short admin password means "admin not configured"
$env:SESSION_SECRET="test-secret-0123456789-abcdefghijklmnopqrstuvwxyz"
$env:STORAGE="memory"
$env:DEMO_MODE="false"; $env:ADMIN_USERNAME="someone"; $env:ADMIN_PASSWORD="short"
npx next start -p 3091
# 3) run the tests
$env:BASE_URL="http://localhost:3090"; $env:STRICT_URL="http://localhost:3091"; npm run test:api
```

The strict server must be fresh (the first order it receives has to be `JSS1001`). In PowerShell, `$env:X = ""` deletes the variable instead of emptying it, which is why a short password is used for the strict server.

## Moving to a database later

| Repository file | Becomes |
|---|---|
| `repos/users.js` | `User` table (unique email, unique phone) |
| `repos/catalog.js` | `Category`, `Product` (stock update as one atomic SQL statement) |
| `repos/orders.js` | `Order`, `OrderItem` (create order + take stock in one transaction) |
| `repos/content.js` | `Policy` (JSON), `Setting` (one row) |

Also move to a shared store: the rate limits (`auth/rateLimit.js`) and password-reset codes (`auth/resetCodes.js`).

## Not built yet

Image upload endpoint (Cloudflare R2), payment gateway and webhooks, email / SMS / WhatsApp notifications, invoice PDF, and connecting the website screens to these endpoints.
