"use client";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { CategoryIcon } from "@/lib/icons";
import { Card, Container } from "../ui";
import SectionHeading from "../ui/SectionHeading";

export default function CategoryGrid() {
  const { categories, products } = useShop();
  return (
    <section className="py-14">
      <Container>
        <SectionHeading eyebrow="What we sell" title="Everything you need, in one place" text="Pick a category to see products and rates." />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <Card as={Link} hover key={c.id} href={`/shop?cat=${c.id}`} className="group flex items-center gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-brand/10 text-3xl text-brand transition group-hover:bg-brand group-hover:text-white"><CategoryIcon name={c.icon} /></span>
              <div className="min-w-0">
                <b className="block text-heading">{c.name}</b>
                <small className="text-mute">{products.filter((p) => p.cat === c.id && p.active !== false).length} products</small>
              </div>
              <LuArrowRight className="ml-auto shrink-0 text-mute transition group-hover:translate-x-1 group-hover:text-brand" />
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
