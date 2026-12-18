export const ADMIN_CREDENTIALS = { user: "admin", pass: "admin123" }; // demo only – not real security
export const ORDER_STATUSES = ["New", "Processing", "Delivered", "Cancelled"];
export const PRODUCT_IMAGES = [
  "cement", "tmt-steel", "steel-sheet", "cement-sheet", "color-sheet", "pvc-pipes", "ms-pipe", "hdpe-pipes", "chemical",
  "water-tank", "diesel-pump", "honda-pump", "submersible", "openwell-pump", "flour-mill", "rice-mill", "generator",
].map((i) => `/images/${i}.jpg`);

// Friendly names for the dropdown: "/images/pvc-pipes.jpg" → "Pvc pipes"
const imageLabel = (path) => { const n = path.split("/").pop().replace(".jpg", "").replace(/-/g, " "); return n[0].toUpperCase() + n.slice(1); };
export const PRODUCT_IMAGE_OPTIONS = PRODUCT_IMAGES.map((value) => ({ value, label: imageLabel(value) }));

export const formatDate = (s) => new Date(s).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
