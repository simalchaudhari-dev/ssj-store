import { notFound } from "next/navigation";
import AdminApp from "@/components/admin/AdminApp";
import { ADMIN_SLUGS } from "@/components/admin/constants";

export const metadata = { title: "JSS Admin Panel" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/*
 * Every section has a list page and, for each record, its own view page (and an edit page):
 *   /admin                                  dashboard
 *   /admin/orders            /admin/orders/<order number>
 *   /admin/products          /admin/products/new   /admin/products/<uuid>   /admin/products/<uuid>/edit
 *   /admin/categories        /admin/categories/<id>
 *   /admin/customers         /admin/customers/<uuid | guest-mobile>   /admin/customers/<uuid>/edit
 *   /admin/policies
 * (a plain product number such as /admin/products/17 still works and turns into the uuid link)
 */
export default async function AdminPage({ params }) {
  const { slug = [] } = await params;
  if (slug.length > 3) notFound();
  const tab = slug.length === 0 ? "dash" : ADMIN_SLUGS[slug[0]];
  if (!tab) notFound();

  let sub = null;
  const [, id, action] = slug;
  if (slug.length >= 2) {
    const edit = action === "edit";
    if (slug.length === 3 && !edit) notFound();

    if (tab === "orders" && slug.length === 2 && /^[A-Za-z0-9-]{1,30}$/.test(id)) sub = { type: "order", id };
    else if (tab === "products" && id === "new" && slug.length === 2) sub = { type: "product", mode: "new" };
    else if (tab === "products" && (UUID.test(id) || /^\d+$/.test(id))) sub = { type: "product", mode: edit ? "edit" : "view", id: id.toLowerCase() };
    else if (tab === "customers" && (UUID.test(id) || /^guest-\d{10}$/.test(id)) && !(edit && id.startsWith("guest-"))) sub = { type: "customer", mode: edit ? "edit" : "view", id: id.toLowerCase() };
    else if (tab === "cats" && slug.length === 2 && /^[a-z0-9-]{1,60}$/.test(id)) sub = { type: "category", id };
    else notFound();
  }
  return <AdminApp tab={tab} sub={sub} />;
}
