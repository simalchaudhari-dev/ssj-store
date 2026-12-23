import { Card, EmptyState } from "../ui";
import AnimatedContent from "../reactbits/AnimatedContent";
import ProductCard from "./ProductCard";

/* view: "grid" (columns) or "list" (rows) */
export default function ProductGrid({ products, onView, onAdd, view = "grid" }) {
  if (!products.length) return <Card><EmptyState title="No products found" text="Try another category or search." /></Card>;
  return (
    <AnimatedContent stagger={0.06} distance={36} duration={0.55} className={view === "list" ? "grid grid-cols-1 gap-3" : "grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3"}>
      {products.map((p) => <ProductCard key={`${view}-${p.id}`} layout={view} product={p} onView={onView} onAdd={onAdd} />)}
    </AnimatedContent>
  );
}
