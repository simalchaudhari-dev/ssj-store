"use client";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { LuBoxes, LuEye, LuIndianRupee, LuShoppingBag, LuTags } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { CategoryIcon } from "@/lib/icons";
import { fmt } from "@/lib/data";
import { Badge, Button, DataTable, EmptyState, Loader } from "../ui";
import StatCard from "./StatCard";
import { Section, ViewHeader } from "./ViewKit";

/* One category: /admin/categories/<id>. Its products, stock and sales at a glance. */
export default function CategoryViewPage({ id }) {
  const router = useRouter();
  const { shop, categories, products, orders, ready } = useShop();
  const lowAt = shop.lowStockAt ?? 10; // "low stock" limit from Admin > Settings
  const cat = categories.find((c) => c.id === id);
  const mine = useMemo(() => products.filter((p) => p.cat === id), [products, id]);

  const sales = useMemo(() => {
    const byUuid = new Map(mine.map((p) => [p.uuid, p]));
    const byId = new Map(mine.map((p) => [p.id, p]));
    let units = 0, revenue = 0;
    for (const o of orders) if (o.status !== "Cancelled") for (const i of o.items) if (byUuid.has(i.uuid) || byId.has(i.id)) { units += i.qty; revenue += i.qty * i.price; }
    return { units, revenue };
  }, [mine, orders]);

  if (!ready) return <Loader block label="Loading category…" />;
  if (!cat) return <EmptyState icon={LuTags} title="Category not found" text="It may have been deleted." action={<Button variant="primary" href="/admin/categories">Back to categories</Button>} />;

  const stock = mine.reduce((s, p) => s + p.stock, 0);
  return (
    <>
      <ViewHeader backHref="/admin/categories" backLabel="Back to categories" title={cat.name}
        badge={<span className="grid h-9 w-9 place-items-center rounded-full bg-brand/10 text-xl text-brand"><CategoryIcon name={cat.icon} /></span>} />

      <div className="mb-4 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        <StatCard icon={LuTags} label="Products" to={mine.length} tone="bg-brand/10 text-brand" />
        <StatCard icon={LuBoxes} label="Units in stock" to={stock} tone="bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300" />
        <StatCard icon={LuShoppingBag} label="Units sold" to={sales.units} tone="bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300" />
        <StatCard icon={LuIndianRupee} label="Revenue" to={sales.revenue} money tone="bg-success-bg text-success" />
      </div>

      <Section title={`Products in ${cat.name} (${mine.length})`}>
        <DataTable rows={mine} rowKey="id" pageSize={10} empty="No products in this category yet." initialSort={{ key: "name", dir: "asc" }} onRowClick={(p) => router.push(`/admin/products/${p.uuid}`)} columns={[
          { key: "name", header: "Product", sortable: true, sortValue: (p) => p.name, render: (p) => (
            <span className="inline-flex items-center gap-3"><img src={p.image} alt="" className="h-10 w-10 shrink-0 rounded-lg border border-line bg-photo object-contain" /><span className="min-w-0"><b className="block max-w-[260px] truncate text-heading">{p.name}</b><small className="text-mute">{p.brand}</small></span></span>
          ) },
          { key: "price", header: "Price", align: "right", nowrap: true, sortable: true, sortValue: (p) => p.price, render: (p) => <b>{fmt(p.price)}</b> },
          { key: "stock", header: "Stock", align: "right", sortable: true, sortValue: (p) => p.stock, render: (p) => <span className={p.stock === 0 ? "text-danger" : p.stock < lowAt ? "text-warn" : ""}>{p.stock}</span> },
          { key: "active", header: "Status", render: (p) => <Badge tone={p.active !== false ? "success" : "neutral"}>{p.active !== false ? "Visible" : "Hidden"}</Badge> },
          { key: "view", header: "", align: "right", render: (p) => <Button size="sm" variant="outline" icon={LuEye} onClick={(e) => { e.stopPropagation(); router.push(`/admin/products/${p.uuid}`); }}>View</Button> },
        ]} />
      </Section>
    </>
  );
}
