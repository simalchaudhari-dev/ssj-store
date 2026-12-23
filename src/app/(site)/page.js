import { SHOP_DATA } from "@/lib/data";
import HomeHero from "@/components/home/HomeHero";
import TextRibbon from "@/components/home/TextRibbon";
import StatsStrip from "@/components/home/StatsStrip";
import CategoryGrid from "@/components/home/CategoryGrid";
import AboutSection from "@/components/home/AboutSection";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import BrandsStrip, { BRANDS } from "@/components/home/BrandsStrip";
import WhyUs from "@/components/home/WhyUs";
import ContactSection from "@/components/home/ContactSection";
import CtaBand from "@/components/home/CtaBand";

export default function HomePage() {
  const { shop } = SHOP_DATA;
  return (
    <>
      <HomeHero phone={shop.phones[0]} />
      <TextRibbon />
      <StatsStrip brandCount={BRANDS.length} />
      <AboutSection />
      <CategoryGrid />
      <FeaturedProducts />
      <BrandsStrip />
      <WhyUs />
      <ContactSection shop={shop} />
      <CtaBand />
    </>
  );
}
