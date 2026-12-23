import { ApiError, paged } from "../http";
import { categoryRepo, productRepo } from "../repos/catalog";

/* Business rules for categories and products. */

const notFound = (what) => new ApiError(404, "NOT_FOUND", `${what} not found.`);

/* ------------------------------------------------------------ categories */

export async function listCategories() {
  const [cats, counts] = await Promise.all([categoryRepo.list(), productRepo.visibleCounts()]);
  return cats.map((c) => ({ ...c, productCount: counts[c.id] || 0 }));
}

export async function getCategory(id) {
  const c = await categoryRepo.get(id);
  if (!c) throw notFound("Category");
  return c;
}

export const createCategory = ({ name, icon }) => categoryRepo.create({ name, icon: icon || "box" });

export async function updateCategory(id, patch) {
  const c = await categoryRepo.update(id, patch);
  if (!c) throw notFound("Category");
  return c;
}

export async function deleteCategory(id) {
  await getCategory(id);
  const n = await productRepo.countByCategory(id);
  if (n > 0) throw new ApiError(409, "CATEGORY_NOT_EMPTY", `This category still has ${n} ${n === 1 ? "product" : "products"}. Move or delete them first.`);
  await categoryRepo.remove(id);
}

/* -------------------------------------------------------------- products */

async function assertCategory(catId) {
  if (!(await categoryRepo.get(catId))) throw new ApiError(422, "UNKNOWN_CATEGORY", "That category does not exist.", { fields: { cat: "That category does not exist." } });
}

/** Public listing only shows visible products; admin can see everything and filter by `active`. */
export async function listProducts(q, { admin = false } = {}) {
  const page = q.page || 1, limit = q.limit || 20;
  const { items, total } = await productRepo.list({
    search: q.q, cat: q.cat, sort: q.sort, stock: admin ? q.stock : undefined,
    active: admin ? q.active : true, page, limit,
  });
  return paged(items, total, { page, limit });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** id = the numeric id or the product uuid. */
export async function getProduct(id, { admin = false } = {}) {
  const p = typeof id === "string" && UUID.test(id) ? await productRepo.getByUuid(id.toLowerCase()) : await productRepo.get(id);
  if (!p || (!admin && p.active === false)) throw notFound("Product");
  return p;
}

export async function createProduct(data) {
  await assertCategory(data.cat);
  return productRepo.create({ brand: "", unit: "piece", stock: 0, image: "/images/cement.jpg", desc: "", ...data, mrp: data.mrp ?? data.price });
}

export async function updateProduct(id, patch) {
  if (patch.cat) await assertCategory(patch.cat);
  const p = await productRepo.update(id, patch);
  if (!p) throw notFound("Product");
  return p;
}

export async function deleteProduct(id) {
  if (!(await productRepo.remove(id))) throw notFound("Product");
}

/** show / hide / delete many products at once. Unknown ids are reported, not fatal. */
export async function bulkProducts({ ids, action }) {
  const done = [], missing = [];
  for (const id of ids) {
    const exists = await productRepo.get(id);
    if (!exists) { missing.push(id); continue; }
    if (action === "delete") await productRepo.remove(id);
    else await productRepo.update(id, { active: action === "show" });
    done.push(id);
  }
  return { action, affected: done.length, ids: done, missing };
}
