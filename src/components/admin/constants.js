import productImages from "@/lib/productImages.json";
// Each admin section has its own URL.
export const ADMIN_PATHS = { dash: "/admin", orders: "/admin/orders", products: "/admin/products", cats: "/admin/categories", customers: "/admin/customers", policies: "/admin/policies", settings: "/admin/settings" };
export const ADMIN_SLUGS = { orders: "orders", products: "products", categories: "cats", customers: "customers", policies: "policies", settings: "settings" }; // URL segment -> tab key
export const ADMIN_CREDENTIALS = { user: "admin", pass: "admin123" }; // shown on the login page for testing only; the real check is on the server
export const ORDER_STATUSES = ["New", "Processing", "Delivered", "Cancelled"];
// Stock pictures offered in the product form dropdown. They live in the Cloudinary folder (see src/lib/productImages.json).
export const PRODUCT_IMAGE_OPTIONS = productImages;

export const formatDate = (s) => new Date(s).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
