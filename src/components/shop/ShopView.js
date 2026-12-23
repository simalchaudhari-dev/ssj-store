"use client";
import AuroraBackdrop from "../ui/AuroraBackdrop";
import ViewToggle from "../ui/ViewToggle";
import MultiSelect from "../ui/MultiSelect";
import GradientText from "../reactbits/GradientText";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useShop } from "@/lib/ShopContext";
import { useSite } from "../site/SiteShell";
import { Card, Container, Loader, SearchInput, Select } from "../ui";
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
  const { products, categories, addToCart, ready } = useShop();
  const { viewProduct } = useSite();
  const [cats, setCats] = useState(initialCat ? [initialCat] : []); // ticked categories; empty = all
  const [q, setQ] = useState(initialQ);
  const [sort, setSort] = useState("");
  const [view, setView] = useState("grid"); // "grid" (columns) or "list" (rows)
  useEffect(() => { try { const v = localStorage.getItem("jss_shop_view"); if (v === "list" || v === "grid") setView(v); } catch (e) { /* ignore */ } }, []);
  const changeView = (v) => { setView(v); try { localStorage.setItem("jss_shop_view", v); } catch (e) { /* ignore */ } };

  const visible = products.filter((p) => p.active !== false);
  const counts = useMemo(() => visible.reduce((m, p) => ({ ...m, [p.cat]: (m[p.cat] || 0) + 1 }), {}), [visible]);
  const list = useMemo(() => {
    let l = visible;
    if (cats.length) l = l.filter((p) => cats.includes(p.cat));
    if (q.trim()) l = l.filter((p) => `${p.name} ${p.brand} ${p.desc}`.toLowerCase().includes(q.trim().toLowerCase()));
    return SORTERS[sort] ? [...l].sort(SORTERS[sort]) : l;
  }, [visible, cats, q, sort]);
  if (!ready) return <Container><Loader block label="Loading products…" className="min-h-[50vh]" /></Container>;
  const title = cats.length === 1 ? categories.find((c) => c.id === cats[0])?.name || "Products" : cats.length > 1 ? `${cats.length} categories` : "All products";
  // the desktop list picks one category at a time; the phone dropdown can tick several
  const listActive = cats.length === 0 ? "" : cats.length === 1 ? cats[0] : "__several";

  return (
    <>
      <section className="relative isolate overflow-hidden bg-gradient-to-r from-brand-dark to-brand text-white">
        <AuroraBackdrop opacity={0.6} height={0.9} />
        <Container className="py-8 sm:py-10">
          <nav className="mb-1 text-sm text-white/80"><Link href="/" className="hover:underline">Home</Link> / Products</nav>
          <h1 className="text-3xl font-extrabold sm:text-4xl"><GradientText colors={["#ffffff", "#ffe58a", "#ffffff"]} animationSpeed={7}>Our products</GradientText></h1>
          <p className="text-white/85">Building material, pumps, generators and farm equipment. Demo prices – call for today&apos;s rate.</p>
        </Container>
      </section>

      <Container className="grid grid-cols-[minmax(0,1fr)] gap-6 py-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <SearchInput className="mb-4 hidden w-full lg:block" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" aria-label="Search products" />
          {/* phones: the categories are shown as chips inside the sticky bar below */}
          <Card padding="none" tone="none" className="hidden bg-surface/60 p-2 shadow-sm lg:block lg:bg-surface">
            <CategoryFilter categories={categories} counts={counts} total={visible.length} active={listActive} onSelect={(id) => setCats(id ? [id] : [])} />
          </Card>
        </aside>

        <div>
          <div className="sticky top-16 z-30 mb-4 bg-page/90 pb-1 pt-2 backdrop-blur lg:top-24 lg:py-2">
            {/* phones: the search box lives here so it stays on screen while scrolling (on large screens it is in the sidebar) */}
            <SearchInput className="mb-2 w-full lg:hidden" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" aria-label="Search products" />
            <MultiSelect className="mb-2 w-full lg:hidden" aria-label="Filter by category" placeholder="All categories" value={cats} onChange={setCats}
              options={categories.map((c) => ({ value: c.id, label: c.name, count: counts[c.id] || 0 }))} />
            <div className="flex items-center justify-between gap-2 sm:gap-3">
            <h2 className="text-base font-bold text-heading sm:text-xl">{title} <span className="text-sm font-normal text-mute sm:text-base">({list.length})</span></h2>
            <div className="flex items-center gap-2">
              <ViewToggle value={view} onChange={changeView} />
              <Select size="sm" className="!w-36 sm:!w-52" value={sort} onChange={(e) => setSort(e.target.value)} options={SORT_OPTIONS} aria-label="Sort products" />
            </div>
            </div>
          </div>
          <ProductGrid products={list} onView={viewProduct} onAdd={addToCart} view={view} />
        </div>
      </Container>
    </>
  );
}
