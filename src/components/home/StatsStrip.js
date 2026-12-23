"use client";
import { useShop } from "@/lib/ShopContext";
import Container from "../ui/Container";
import CountUp from "../reactbits/CountUp";

/* Numbers count up when the strip scrolls into view (React Bits CountUp). */
export default function StatsStrip({ brandCount }) {
  const { products, categories } = useShop();
  const stats = [
    [50, "Years of experience"],
    [categories.length, "Product categories"],
    [products.length, "Products in this catalogue"],
    [brandCount, "Trusted brands"],
  ];
  return (
    <section className="border-b border-line bg-surface">
      <Container className="grid grid-cols-2 divide-line py-6 md:grid-cols-4 md:divide-x">
        {stats.map(([n, l]) => (
          <div key={l} className="px-4 py-2 text-center">
            <b className="block text-3xl font-extrabold text-brand"><CountUp to={n} duration={1.6} suffix={l === "Product categories" ? "" : "+"} /></b>
            <span className="text-sm text-mute">{l}</span>
          </div>
        ))}
      </Container>
    </section>
  );
}
