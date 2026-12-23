"use client";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { useSite } from "../site/SiteShell";
import ProductCard from "../shop/ProductCard";
import Container from "../ui/Container";
import SectionHeading from "../ui/SectionHeading";
import AnimatedContent from "../reactbits/AnimatedContent";

export default function FeaturedProducts() {
  const { products, addToCart } = useShop();
  const { viewProduct } = useSite();
  const top = products.filter((p) => p.active !== false).sort((a, b) => b.rating - a.rating).slice(0, 4);
  return (
    <section className="py-14">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <SectionHeading eyebrow="Popular" title="Customer favourites" />
          <Link href="/shop" className="mb-8 inline-flex items-center gap-1.5 font-bold text-brand hover:underline">View all products <LuArrowRight /></Link>
        </div>
        <AnimatedContent stagger={0.08} distance={40} duration={0.6} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {top.map((p) => <ProductCard key={p.id} product={p} onView={viewProduct} onAdd={addToCart} />)}
        </AnimatedContent>
      </Container>
    </section>
  );
}
