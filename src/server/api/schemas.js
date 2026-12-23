import { z } from "zod";

/*
 * Request validation for the catalogue, orders, customers, policies and settings APIs.
 * NOTE: partial (PATCH) schemas must not contain defaults, otherwise Zod would fill missing fields and overwrite data.
 * Defaults for new records are applied in the services instead.
 */
export const ORDER_STATUSES = ["New", "Processing", "Delivered", "Cancelled"];
export const PAYMENT_STATUSES = ["Paid", "Unpaid", "Refunded", "Pay on delivery", "Pay at showroom", "Pending online payment"];
export const PAYMENT_METHODS = ["upi", "card", "netbanking", "cod", "showroom"];
export const ICONS = ["brick", "roof", "pipe", "chemical", "tank", "pump", "farm", "generator", "box"];
export const POLICY_KEYS = ["terms", "privacy"];

const text = (min, max, label = "This field") => z.string().trim().min(min, `${label} is required`).max(max, `${label} is too long`);
const money = z.number("Enter a number").min(0, "Cannot be negative").max(10_000_000, "Too large");
const optionalEmail = z.string().trim().toLowerCase().max(254).refine((v) => v === "" || /^\S+@\S+\.\S+$/.test(v), "Enter a valid email address");

// "/images/x.jpg" (bundled), an https URL (e.g. Cloudflare R2), or a small uploaded picture as a data URL
const image = z.string().max(900_000, "Image is too large").refine(
  (v) => v.startsWith("/images/") || v.startsWith("https://") || /^data:image\/(png|jpe?g|webp);base64,/.test(v),
  "Use an /images/ path, an https URL or a PNG/JPG/WebP upload");

/* ---- listing ---- */
const pageNo = z.coerce.number().int().min(1).max(100000);
const pageSize = z.coerce.number().int().min(1).max(100);
const flag = z.enum(["true", "false"]).transform((v) => v === "true");
export const paging = { page: pageNo.optional(), limit: pageSize.optional() };

export const productQuery = z.object({
  ...paging,
  q: z.string().trim().max(100).optional(),
  cat: z.string().max(60).optional(),
  sort: z.enum(["featured", "newest", "name", "price", "-price", "rating", "stock"]).optional(),
  stock: z.enum(["low", "out"]).optional(),
  active: flag.optional(),
});

export const orderQuery = z.object({
  ...paging,
  q: z.string().trim().max(100).optional(),
  status: z.enum(ORDER_STATUSES).optional(),
  payment: z.enum(["paid", "unpaid"]).optional(),
  from: z.iso.datetime({ offset: true }).or(z.iso.date()).optional(),
  to: z.iso.datetime({ offset: true }).or(z.iso.date()).optional(),
  sort: z.enum(["-date", "date", "-total", "total"]).optional(),
});

export const listQuery = z.object({ ...paging, q: z.string().trim().max(100).optional() });
export const dashboardQuery = z.object({ range: z.enum(["7", "30", "all"]).optional() });

/* ---- categories ---- */
const categoryFields = { name: text(2, 60, "Name"), icon: z.enum(ICONS) };
export const categoryCreate = z.object({ name: categoryFields.name, icon: categoryFields.icon.optional() });
export const categoryUpdate = z.object(categoryFields).partial().refine((o) => Object.keys(o).length > 0, "Send at least one field to change");

/* ---- products ---- */
const productFields = {
  name: text(2, 120, "Name"),
  cat: text(1, 60, "Category"),
  brand: z.string().trim().max(60),
  price: money,
  mrp: money,
  unit: text(1, 20, "Unit"),
  stock: z.number("Enter a whole number").int("Enter a whole number").min(0, "Cannot be negative").max(1_000_000),
  image,
  desc: z.string().trim().max(2000),
  active: z.boolean(),
  rating: z.number().min(0).max(5),
};
export const productCreate = z.object({ name: productFields.name, cat: productFields.cat, price: productFields.price,
  brand: productFields.brand.optional(), mrp: productFields.mrp.optional(), unit: productFields.unit.optional(), stock: productFields.stock.optional(),
  image: productFields.image.optional(), desc: productFields.desc.optional(), active: productFields.active.optional(), rating: productFields.rating.optional() });
export const productUpdate = z.object(productFields).partial().refine((o) => Object.keys(o).length > 0, "Send at least one field to change");
export const productBulk = z.object({
  ids: z.array(z.number().int().positive()).min(1).max(200),
  action: z.enum(["show", "hide", "delete"]),
});

/* ---- orders ---- */
const orderItem = z.object({ productId: z.number().int().positive(), qty: z.number().int().min(1, "Quantity must be at least 1").max(100000) });
const items = z.array(orderItem).min(1, "Add at least one item").max(50, "Too many items")
  .refine((a) => new Set(a.map((i) => i.productId)).size === a.length, "Each product can appear only once");

const address = z.object({
  address: text(5, 200, "Address"),
  city: text(1, 80, "Village / town"),
  pincode: z.string().trim().regex(/^\d{6}$/, "Pincode must be 6 digits"),
});

export const quoteSchema = z.object({ items, delivery: z.enum(["home", "pickup"]) });

export const orderCreate = z.object({
  items,
  customer: z.object({
    name: text(2, 80, "Name"),
    phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
    email: optionalEmail.optional(),
  }),
  delivery: z.enum(["home", "pickup"]),
  address: address.optional(),
  notes: z.string().trim().max(500).optional(),
  payment: z.enum(PAYMENT_METHODS),
}).superRefine((o, ctx) => {
  if (o.delivery === "home" && !o.address) ctx.addIssue({ code: "custom", path: ["address"], message: "Delivery address is required for home delivery" });
  if (o.payment === "cod" && o.delivery !== "home") ctx.addIssue({ code: "custom", path: ["payment"], message: "Cash on delivery is only available for home delivery" });
  if (o.payment === "showroom" && o.delivery !== "pickup") ctx.addIssue({ code: "custom", path: ["payment"], message: "Pay at showroom is only available for pickup" });
});

export const orderAdminUpdate = z.object({
  status: z.enum(ORDER_STATUSES),
  paymentStatus: z.enum(PAYMENT_STATUSES),
  notes: z.string().trim().max(500),
}).partial().refine((o) => Object.keys(o).length > 0, "Send at least one field to change");

/* ---- customers (admin) ---- */
export const customerUpdate = z.object({
  name: text(2, 80, "Name"),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address")),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  address: z.string().trim().max(200),
  city: z.string().trim().max(80),
  pincode: z.string().trim().regex(/^(\d{6})?$/, "Pincode must be 6 digits"),
}).partial().refine((o) => Object.keys(o).length > 0, "Send at least one field to change");

/* ---- policies and settings ---- */
export const policySave = z.object({
  title: text(1, 100, "Title"),
  showNotice: z.boolean(),
  sections: z.array(z.object({
    id: z.string().max(30).optional(),
    heading: text(1, 120, "Section heading"),
    body: z.string().max(8000, "Section text is too long"),
  })).min(1, "Add at least one section").max(40),
});

export const settingsUpdate = z.object({
  name: text(2, 120, "Name"),
  tagline: z.string().trim().max(200),
  address: text(5, 200, "Address"),
  phones: z.array(z.string().trim().regex(/^[0-9 +\-]{8,20}$/, "Enter a valid phone number")).min(1).max(4),
  email: z.union([z.literal(""), z.string().trim().toLowerCase().email("Enter a valid email address").max(120)]),
  hours: z.string().trim().max(200),
  acceptOrders: z.boolean(),
  lowStockAt: z.number("Enter a number").int("Whole number only").min(0).max(100000),
  deliveryFee: money,
  freeDeliveryAbove: money,
}).partial().refine((o) => Object.keys(o).length > 0, "Send at least one field to change");
