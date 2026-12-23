"use client";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { LuBoxes, LuCopy, LuExternalLink, LuIndianRupee, LuPackageSearch, LuPencil, LuShoppingBag, LuTrash2 } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { useConfirm } from "@/lib/ConfirmContext";
import { fmt } from "@/lib/data";
import { Badge, Button, Card, EmptyState, Loader } from "../ui";
import StockTag from "../ui/StockTag";
import Rating from "../ui/Rating";
import StatCard from "./StatCard";
import { DetailList, OrdersMini, Section, ViewHeader } from "./ViewKit";

/* Read-only page for one product: /admin/products/<uuid>. Edit and delete are buttons at the top. */
export default function ProductViewPage({ id }) {
  const router = useRouter();
  const confirm = useConfirm();
  const { shop, products, categories, orders, ready, deleteProduct, toast } = useShop();
  const lowAt = shop.lowStockAt ?? 10; // "low stock" limit from Admin > Settings
  const p = products.find((x) => x.uuid === id || String(x.id) === String(id));

  // an old numeric link becomes the permanent uuid link
  useEffect(() => { if (p?.uuid && p.uuid !== id) router.replace(`/admin/products/${p.uuid}`); }, [p?.uuid, id, router]);

  const sales = useMemo(() => {
    if (!p) return { units: 0, revenue: 0, orders: [] };
    const hit = (i) => i.uuid === p.uuid || i.id === p.id;
    const list = orders.filter((o) => o.items.some(hit));
    let units = 0, revenue = 0;
    for (const o of list) if (o.status !== "Cancelled") for (const i of o.items) if (hit(i)) { units += i.qty; revenue += i.qty * i.price; }
    return { units, revenue, orders: list };
  }, [orders, p]);

  if (!ready) return <Loader block label="Loading product…" />;
  if (!p) return <EmptyState icon={LuPackageSearch} title="Product not found" text="It may have been deleted." action={<Button variant="primary" href="/admin/products">Back to products</Button>} />;

  const cat = categories.find((c) => c.id === p.cat);
  const off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const remove = async () => {
    if (!(await confirm.delete(`Delete "${p.name}"?`, "This product will be removed from the store. Old orders keep their copy of it. This cannot be undone."))) return;
    const r = await deleteProduct(p.id);
    if (r.ok) { toast("Product deleted"); router.push("/admin/products"); }
  };

  return (
    <>
      <ViewHeader backHref="/admin/products" backLabel="Back to products" title={p.name}
        badge={<Badge tone={p.active !== false ? "success" : "neutral"}>{p.active !== false ? "Visible in store" : "Hidden"}</Badge>}
        actions={<>
          <Button variant="outline" icon={LuExternalLink} href={`/shop/${p.uuid}`} target="_blank" rel="noreferrer">View in store</Button>
          <Button variant="primary" icon={LuPencil} href={`/admin/products/${p.uuid}/edit`}>Edit</Button>
          <Button variant="danger" icon={LuTrash2} onClick={remove}>Delete</Button>
        </>} />

      <div className="mb-4 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        <StatCard icon={LuIndianRupee} label="Selling price" value={`${fmt(p.price)} / ${p.unit}`} tone="bg-success-bg text-success" />
        <StatCard icon={LuBoxes} label="In stock" to={p.stock} tone={p.stock === 0 ? "bg-danger-bg text-danger" : p.stock < lowAt ? "bg-warn-bg text-amber-600" : "bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-300"} />
        <StatCard icon={LuShoppingBag} label="Units sold" to={sales.units} tone="bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300" />
        <StatCard icon={LuIndianRupee} label="Revenue from it" to={sales.revenue} money tone="bg-brand/10 text-brand" />
      </div>

      <div className="mb-4 grid items-start gap-4 lg:grid-cols-[360px_1fr]">
        <Card className="relative">
          {off > 0 && <Badge tone="solidDanger" className="absolute left-5 top-5 z-10">{off}% off</Badge>}
          <img src={p.image} alt={p.name} className="aspect-square w-full rounded-xl border border-line bg-photo object-contain p-3 mix-blend-multiply dark:mix-blend-normal" />
        </Card>
        <div>
          <Section title="Details">
            <div className="mb-3 flex flex-wrap items-center gap-3"><Rating value={p.rating} /><StockTag stock={p.stock} /></div>
            <p className="mb-3 text-ink-2">{p.desc || "No description."}</p>
            <DetailList rows={[
              ["Brand", p.brand], ["Category", cat?.name], ["Sold per", p.unit], ["Price", `${fmt(p.price)} / ${p.unit}`],
              ["MRP", p.mrp > p.price ? `${fmt(p.mrp)} / ${p.unit}` : null], ["Rating", `${p.rating} / 5`],
            ]} />
          </Section>
          <Section title="Product ID">
            <p className="text-xs text-mute">Permanent. Use it to track this product across orders and exports.</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <code className="break-all rounded bg-surface-3 px-2 py-1.5 font-mono text-xs text-ink-2">{p.uuid}</code>
              <Button size="sm" variant="outline" icon={LuCopy} onClick={() => { navigator.clipboard?.writeText(p.uuid); toast("Product ID copied"); }}>Copy</Button>
              <span className="text-xs text-mute">Number: #{p.id}</span>
            </div>
          </Section>
        </div>
      </div>

      <Section title={`Orders with this product (${sales.orders.length})`}>
        <OrdersMini orders={sales.orders} onOpen={(oid) => router.push(`/admin/orders/${oid}`)} empty="This product has not been ordered yet." />
      </Section>
    </>
  );
}
