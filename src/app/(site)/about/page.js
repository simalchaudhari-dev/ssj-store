import { SHOP_DATA } from "@/lib/data";
import Container from "@/components/ui/Container";
import AboutSection from "@/components/home/AboutSection";
import StatsStrip from "@/components/home/StatsStrip";
import BrandsStrip, { BRANDS } from "@/components/home/BrandsStrip";
import WhyUs from "@/components/home/WhyUs";
import ContactSection from "@/components/home/ContactSection";
import CtaBand from "@/components/home/CtaBand";

export const metadata = { title: "About us – JSS" };

export default function AboutPage() {
  const { shop } = SHOP_DATA;
  return (
    <>
      <section className="bg-gradient-to-br from-brand-dark to-navy py-14 text-white">
        <Container>
          <p className="text-sm font-bold uppercase tracking-widest text-gold">About us</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{shop.name}</h1>
          <p className="mt-2 max-w-2xl text-white/85">{shop.tagline}. Family business at {shop.address}, serving builders, families and farmers for over five decades.</p>
        </Container>
      </section>
      <AboutSection standalone />
      <StatsStrip brandCount={BRANDS.length} />
      <BrandsStrip title="Brands we stand behind" />
      <WhyUs />
      <ContactSection shop={shop} />
      <CtaBand />
    </>
  );
}
