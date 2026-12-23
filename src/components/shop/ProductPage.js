"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuChevronRight, LuPhone, LuShieldCheck, LuShoppingCart, LuTruck, LuZap, LuPackageSearch } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { fmt } from "@/lib/data";
import { Badge, Button, Card, Container, EmptyState, Loader, Note, QuantityStepper } from "../ui";
import Rating from "../ui/Rating";
import Price from "../ui/Price";
import StockTag from "../ui/StockTag";
import ProductCard from "./ProductCard";

/* Full page for one product: /shop/[id]. Reads the live catalogue (so admin edits show up here too). */
export default function ProductPage({ id }) {
  const router = useRouter();
  const { shop, products, categories, addToCart, ready } = useShop();
  const lowAt = shop.lowStockAt ?? 10; // "low stock" limit from Admin > Settings
  const [qty, setQty] = useState(1);

  const p = products.find((x) => x.uuid === id || String(x.id) === String(id)); // the link carries the uuid (a plain number also works)

  // an old numeric link (/shop/2) is turned into the permanent uuid link
  useEffect(() => { if (p?.uuid && p.uuid !== id) router.replace(`/shop/${p.uuid}`); }, [p?.uuid, id, router]);

  if (!ready) return <Container><Loader block label="Loading product…" className="min-h-[50vh]" /></Container>;
  if (!p) {
    return (
      <Container className="py-16">
        <EmptyState icon={LuPackageSearch} title="Product not found" text="This product may have been removed or the link is wrong." action={<Button href="/shop" variant="primary">Browse all products</Button>} />
      </Container>
    );
  }

  const cat = categories.find((c) => c.id === p.cat);
  const off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const out = p.stock <= 0;
  const maxQty = Math.max(1, p.stock);
  const related = products.filter((x) => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  const specs = [
    ["Brand", p.brand],
    ["Category", cat?.name],
    ["Sold per", p.unit],
    ["Price", `${fmt(p.price)} / ${p.unit}`],
    ["MRP", p.mrp > p.price ? `${fmt(p.mrp)} / ${p.unit}` : null],
    ["Availability", out ? "Out of stock" : p.stock < lowAt ? `Only ${p.stock} left` : "In stock"],
  ].filter(([, v]) => v);

  const add = () => addToCart(p.id, qty);
  const buy = () => { addToCart(p.id, qty); router.push("/checkout"); };

  return (
    <Container className="py-6 sm:py-10">
      <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1 text-sm text-mute">
        <Link href="/" className="hover:text-brand">Home</Link><LuChevronRight />
        <Link href="/shop" className="hover:text-brand">Products</Link><LuChevronRight />
        {cat && <><Link href={`/shop?cat=${cat.id}`} className="hover:text-brand">{cat.name}</Link><LuChevronRight /></>}
        <span className="font-semibold text-heading">{p.name}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div className="relative">
          {off > 0 && <Badge tone="solidDanger" className="absolute left-4 top-4 z-10">{off}% off</Badge>}
          <img src={p.image} alt={p.name} className="aspect-square w-full rounded-2xl border border-line bg-photo object-contain p-4 mix-blend-multiply dark:mix-blend-normal" />
        </div>

        <div>
          <Link href={`/shop?cat=${p.cat}`} className="text-xs font-bold uppercase tracking-wide text-brand hover:underline">{p.brand}</Link>
          <h1 className="mb-2 mt-1 text-2xl font-extrabold leading-tight text-heading sm:text-3xl">{p.name}</h1>
          <Rating value={p.rating} />
          <div className="my-4"><Price product={p} /></div>
          <p className="mb-3 leading-relaxed text-ink-2">{p.desc}</p>
          <StockTag stock={p.stock} />

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} min={1} max={maxQty} editable label="Quantity" />
            <span className="text-sm text-mute">Total <b className="text-heading">{fmt(p.price * qty)}</b></span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Button variant="accent" size="lg" icon={LuShoppingCart} disabled={out} onClick={add}>Add to cart</Button>
            <Button variant="primary" size="lg" icon={LuZap} disabled={out} onClick={buy}>Buy now</Button>
          </div>

          <Note>Demo price. Call {shop.phones[0]} for today&apos;s rate and bulk discount.</Note>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[[LuTruck, "Delivery in Dahod"], [LuShieldCheck, "Genuine brand product"], [LuPhone, `Call ${shop.phones[0]}`]].map(([Icon, text]) => (
              <div key={text} className="flex items-center gap-2 rounded-xl border border-line bg-surface p-3 text-sm text-ink-2"><Icon className="shrink-0 text-lg text-brand" />{text}</div>
            ))}
          </div>
        </div>
      </div>

      <Card className="mt-8">
        <h2 className="mb-3 text-lg font-bold text-heading">Product details</h2>
        <dl className="grid gap-x-8 sm:grid-cols-2">
          {specs.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-line py-2.5 text-sm"><dt className="text-mute">{k}</dt><dd className="text-right font-semibold text-heading">{v}</dd></div>
          ))}
        </dl>
      </Card>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-heading">You may also like</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} product={r} onView={(x) => router.push(`/shop/${x.uuid || x.id}`)} onAdd={addToCart} />)}
          </div>
        </section>
      )}
    </Container>
  );
}
