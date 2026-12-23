"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LuCopy, LuDownload, LuEye, LuEyeOff, LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { useConfirm } from "@/lib/ConfirmContext";
import { fmt } from "@/lib/data";
import { Button, DataTable, IconButton, LinkButton, QuantityStepper, SearchInput, Select, Tabs, Toggle } from "../ui";
import PageTitle from "./PageTitle";
import { downloadCsv } from "./utils";

export default function ProductsTab({ params = {} }) {
  const { shop, products, categories, saveProduct, deleteProduct, deleteProducts, updateProducts, toast } = useShop();
  const confirm = useConfirm();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [stock, setStock] = useState(params.stock || "");
  const [sel, setSel] = useState([]);
  const catName = (id) => categories.find((c) => c.id === id)?.name || "—";

  const lowAt = shop.lowStockAt ?? 10; // "low stock" limit from Admin > Settings
  const counts = useMemo(() => ({
    all: products.length,
    visible: products.filter((p) => p.active !== false).length,
    low: products.filter((p) => p.stock > 0 && p.stock < lowAt).length,
    out: products.filter((p) => p.stock === 0).length,
  }), [products, lowAt]);

  const list = products.filter((p) => (!cat || p.cat === cat)
    && (!stock || (stock === "low" ? p.stock < lowAt : stock === "out" ? p.stock === 0 : p.active === false))
    && `${p.name} ${p.brand}`.toLowerCase().includes(q.trim().toLowerCase()));

  const exportCsv = () => downloadCsv("products.csv", [
    ["ID", "Name", "Category", "Brand", "Price", "MRP", "Unit", "Stock", "Visible"],
    ...list.map((p) => [p.id, p.name, catName(p.cat), p.brand, p.price, p.mrp, p.unit, p.stock, p.active === false ? "No" : "Yes"]),
  ]);

  const columns = [
    {
      key: "name", header: "Product", sortable: true, sortValue: (p) => p.name,
      render: (p) => (
        <div className="flex items-center gap-3">
          <img src={p.image} alt="" className="h-11 w-11 shrink-0 rounded-lg border border-line bg-photo object-contain" />
          <div className="min-w-0"><b className="block max-w-[280px] truncate text-heading">{p.name}</b><small className="text-mute">{p.brand}</small></div>
        </div>
      ),
    },
    {
      key: "uuid", header: "Product ID", nowrap: true, mobile: "hide",
      render: (p) => (
        <button type="button" title={`${p.uuid}\nClick to copy`} className="cursor-pointer rounded bg-surface-3 px-1.5 py-0.5 font-mono text-xs text-ink-2 hover:text-heading"
          onClick={(e) => { e.stopPropagation(); navigator.clipboard?.writeText(p.uuid); toast("Product ID copied"); }}>#{p.id} · {String(p.uuid).slice(0, 8)}</button>
      ),
    },
    { key: "cat", header: "Category", sortable: true, nowrap: true, sortValue: (p) => catName(p.cat), render: (p) => catName(p.cat) },
    {
      key: "price", header: "Price", sortable: true, nowrap: true, sortValue: (p) => p.price,
      render: (p) => <><b>{fmt(p.price)}</b>{p.mrp > p.price && <s className="ml-1.5 text-xs text-mute">{fmt(p.mrp)}</s>}<small className="block text-mute">per {p.unit.replace(/^per /, "")}</small></>,
    },
    { key: "stock", header: "Stock", sortable: true, sortValue: (p) => p.stock, render: (p) => <span className="inline-block" onClick={(e) => e.stopPropagation()}><QuantityStepper editable label="Stock" value={p.stock} min={0} valueClassName={p.stock === 0 ? "text-danger" : p.stock < lowAt ? "text-warn" : "text-ink"} onChange={(n) => saveProduct({ id: p.id, stock: n })} /></span> },
    {
      key: "active", header: "Visible",
      render: (p) => <span className="inline-block" onClick={(e) => e.stopPropagation()}><Toggle checked={p.active !== false} label={`Show ${p.name} in store`} onChange={async (v) => { const r = await saveProduct({ id: p.id, active: v }); if (r.ok) toast(v ? "Visible in store" : "Hidden from store"); }} /></span>,
    },
    {
      key: "actions", header: "", align: "right", nowrap: true,
      render: (p) => (
        <div className="flex justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
          <Button variant="outline" size="sm" icon={LuEye} onClick={() => router.push(`/admin/products/${p.uuid || p.id}`)}>View</Button>
          <IconButton size="sm" icon={LuPencil} label="Edit" title="Edit" onClick={() => router.push(`/admin/products/${p.uuid || p.id}/edit`)} />
          <IconButton size="sm" icon={LuCopy} label="Duplicate" title="Duplicate" onClick={async () => { const r = await saveProduct({ ...p, id: undefined, name: p.name + " (copy)" }); if (r.ok) toast("Product duplicated"); }} />
          <IconButton variant="danger" size="sm" icon={LuTrash2} label="Delete" onClick={async () => { if (await confirm.delete(`Delete "${p.name}"?`, "This product will be removed from the store. This cannot be undone.")) { const r = await deleteProduct(p.id); if (r.ok) toast("Product deleted"); } }} />
        </div>
      ),
    },
  ];

  const stockFilters = [
    { key: "low", label: "Low stock", count: counts.low },
    { key: "out", label: "Out of stock", count: counts.out },
    { key: "hidden", label: "Hidden", count: counts.all - counts.visible },
  ];

  return (
    <>
      <PageTitle action={
        <div className="flex gap-2">
          <Button variant="outline" icon={LuDownload} onClick={exportCsv}>Export CSV</Button>
          <Button variant="primary" icon={LuPlus} onClick={() => router.push("/admin/products/new")}>Add product</Button>
        </div>
      }>Products</PageTitle>

      <div className="mb-3 flex items-center gap-3 overflow-x-auto">
        <Tabs toggle label="Stock filters" items={stockFilters} value={stock} onChange={setStock} className="!overflow-visible !pb-0" />
        <span className="whitespace-nowrap text-sm text-mute">{counts.all} products · {counts.visible} visible</span>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="w-full sm:w-64" />
        <Select size="sm" className="!w-48" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category filter">
          <option value="">All categories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </div>

      {sel.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm text-white">
          <b>{sel.length} selected</b>
          <Button size="sm" variant="outline" icon={LuEye} onClick={async () => { const r = await updateProducts(sel, { active: true }); if (r.ok) { toast("Products are now visible"); setSel([]); } }}>Show</Button>
          <Button size="sm" variant="outline" icon={LuEyeOff} onClick={async () => { const r = await updateProducts(sel, { active: false }); if (r.ok) { toast("Products hidden"); setSel([]); } }}>Hide</Button>
          <Button size="sm" variant="danger" icon={LuTrash2} onClick={async () => { if (await confirm.delete(`Delete ${sel.length} ${sel.length === 1 ? "product" : "products"}?`, "The selected products will be removed from the store. This cannot be undone.")) { const r = await deleteProducts(sel); if (r.ok) { toast("Products deleted"); setSel([]); } } }}>Delete</Button>
          <LinkButton tone="inverse" className="ml-auto" onClick={() => setSel([])}>Clear</LinkButton>
        </div>
      )}

      <DataTable columns={columns} rows={list} selectable selected={sel} onSelectedChange={setSel} onRowClick={(p) => router.push(`/admin/products/${p.uuid || p.id}`)} initialSort={{ key: "id", dir: "desc" }} pageSize={10} empty="No products match your filters." />

    </>
  );
}
