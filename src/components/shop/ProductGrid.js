import { Card, EmptyState } from "../ui";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products, onView, onAdd }) {
  if (!products.length) return <Card><EmptyState title="No products found" text="Try another category or search." /></Card>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
      {products.map((p) => <ProductCard key={p.id} product={p} onView={onView} onAdd={onAdd} />)}
    </div>
  );
}
