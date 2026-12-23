"use client";
import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { CategoryIcon } from "@/lib/icons";
import { useTheme } from "@/lib/ThemeContext";
import { Container } from "../ui";
import AnimatedContent from "../reactbits/AnimatedContent";
import SpotlightCard from "../reactbits/SpotlightCard";
import SectionHeading from "../ui/SectionHeading";

export default function CategoryGrid() {
  const { categories, products } = useShop();
  const { theme } = useTheme();
  return (
    <section className="py-14">
      <Container>
        <SectionHeading eyebrow="What we sell" title="Everything you need, in one place" text="Pick a category to see products and rates." />
        <AnimatedContent stagger={0.07} distance={36} duration={0.6} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} href={`/shop?cat=${c.id}`} className="group block">
             <SpotlightCard theme={theme} spotlightColor="#14949f" intensity={theme === "dark" ? 0.2 : 0.35}
               style={{ "--spotlight-card-surface": "var(--color-surface)", "--spotlight-card-border": "var(--color-line)" }} className="flex items-center gap-4 p-5">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-brand/10 text-3xl text-brand transition group-hover:bg-brand group-hover:text-white"><CategoryIcon name={c.icon} /></span>
              <div className="min-w-0">
                <b className="block text-heading">{c.name}</b>
                <small className="text-mute">{products.filter((p) => p.cat === c.id && p.active !== false).length} products</small>
              </div>
              <LuArrowRight className="ml-auto shrink-0 text-mute transition group-hover:translate-x-1 group-hover:text-brand" />
             </SpotlightCard>
            </Link>
          ))}
        </AnimatedContent>
      </Container>
    </section>
  );
}
