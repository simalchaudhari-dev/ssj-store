"use client";
import { LuShoppingCart } from "react-icons/lu";
import { useTheme } from "@/lib/ThemeContext";
import { Badge, Button } from "../ui";
import SpotlightCard from "../reactbits/SpotlightCard";
import Rating from "../ui/Rating";
import Price from "../ui/Price";
import StockTag from "../ui/StockTag";

/* layout: "grid" = a tall card for a column grid, "list" = one wide row (picture left, details middle, price and button right). */
export default function ProductCard({ product: p, onView, onAdd, layout = "grid" }) {
  const { theme } = useTheme();
  const off = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
  const row = layout === "list";

  const picture = (
    <button onClick={() => onView(p)} aria-label={`View ${p.name}`} className={`relative cursor-pointer overflow-hidden bg-photo p-3 ${row ? "aspect-square w-24 shrink-0 self-start sm:w-44" : "aspect-square"}`}>
      {off > 0 && <Badge tone="solidDanger" className="absolute left-2 top-2 z-10">{off}% off</Badge>}
      <img loading="lazy" src={p.image} alt={p.name} className="h-full w-full object-contain mix-blend-multiply transition group-hover:scale-105" />
    </button>
  );

  return (
    <SpotlightCard theme={theme} spotlightColor="#14949f" intensity={theme === "dark" ? 0.22 : 0.35} spotlightSize={row ? 420 : 300}
      style={{ "--spotlight-card-surface": "var(--color-surface)", "--spotlight-card-border": "var(--color-line)" }}
      className={`group overflow-hidden transition duration-300 hover:shadow-xl ${row ? "flex flex-row hover:-translate-y-0.5" : "flex h-full flex-col hover:-translate-y-1"}`}>
      {picture}
      {row ? (
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
          <div className="min-w-0 flex-1 space-y-1.5">
            <small className="font-bold uppercase tracking-wide text-brand">{p.brand}</small>
            <h3 onClick={() => onView(p)} className="cursor-pointer text-base font-semibold text-heading hover:text-brand">{p.name}</h3>
            <Rating value={p.rating} />
            {p.desc && <p className="hidden text-sm text-mute sm:line-clamp-2">{p.desc}</p>}
            <div><StockTag stock={p.stock} /></div>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:w-48 sm:gap-3">
            <Price product={p} />
            <Button variant="primary" icon={LuShoppingCart} full className="whitespace-nowrap" disabled={p.stock <= 0} onClick={() => onAdd(p.id)}>Add to cart</Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
          <small className="font-bold uppercase tracking-wide text-brand">{p.brand}</small>
          <h3 onClick={() => onView(p)} className="min-h-[40px] cursor-pointer text-sm font-semibold text-heading hover:text-brand">{p.name}</h3>
          <Rating value={p.rating} />
          <Price product={p} />
          <StockTag stock={p.stock} />
          <Button variant="primary" icon={LuShoppingCart} full className="mt-auto whitespace-nowrap !px-2" disabled={p.stock <= 0} onClick={() => onAdd(p.id)}>Add to cart</Button>
        </div>
      )}
    </SpotlightCard>
  );
}
