"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useShop } from "@/lib/ShopContext";
import { useSite } from "../site/SiteShell";
import { Card, Container, SearchInput, Select } from "../ui";
import CategoryFilter from "./CategoryFilter";
import ProductGrid from "./ProductGrid";

const SORTERS = { pl: (a, b) => a.price - b.price, ph: (a, b) => b.price - a.price, rt: (a, b) => b.rating - a.rating };
const SORT_OPTIONS = [
  { value: "", label: "Sort: Featured" },
  { value: "pl", label: "Price: low to high" },
  { value: "ph", label: "Price: high to low" },
  { value: "rt", label: "Top rated" },
];

export default function ShopView({ initialCat = "", initialQ = "" }) {
  const { products, categories, addToCart } = useShop();
  const { viewProduct } = useSite();
  const [cat, setCat] = useState(initialCat);
  const [q, setQ] = useState(initialQ);
  const [sort, setSort] = useState("");

  const visible = products.filter((p) => p.active !== false);
  const counts = useMemo(() => visible.reduce((m, p) => ({ ...m, [p.cat]: (m[p.cat] || 0) + 1 }), {}), [visible]);
  const list = useMemo(() => {
    let l = visible;
    if (cat) l = l.filter((p) => p.cat === cat);
    if (q.trim()) l = l.filter((p) => `${p.name} ${p.brand} ${p.desc}`.toLowerCase().includes(q.trim().toLowerCase()));
    return SORTERS[sort] ? [...l].sort(SORTERS[sort]) : l;
  }, [visible, cat, q, sort]);
  const title = cat ? categories.find((c) => c.id === cat)?.name || "Products" : "All products";

  return (
    <>
      <section className="bg-gradient-to-r from-brand-dark to-brand text-white">
        <Container className="py-8">
          <nav className="mb-1 text-sm text-white/80"><Link href="/" className="hover:underline">Home</Link> / Products</nav>
          <h1 className="text-3xl font-extrabold">Our products</h1>
          <p className="text-white/85">Building material, pumps, generators and farm equipment. Demo prices – call for today&apos;s rate.</p>
        </Container>
      </section>

      <Container className="grid grid-cols-[minmax(0,1fr)] gap-6 py-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <SearchInput className="mb-4 w-full" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" aria-label="Search products" />
          <Card padding="none" tone="none" className="bg-surface/60 p-2 lg:bg-surface">
            <CategoryFilter categories={categories} counts={counts} total={visible.length} active={cat} onSelect={setCat} />
          </Card>
        </aside>

        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-heading">{title} <span className="text-base font-normal text-mute">({list.length})</span></h2>
            <Select size="sm" className="!w-52" value={sort} onChange={(e) => setSort(e.target.value)} options={SORT_OPTIONS} aria-label="Sort products" />
          </div>
          <ProductGrid products={list} onView={viewProduct} onAdd={addToCart} />
        </div>
      </Container>
    </>
  );
}
