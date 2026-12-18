import { LuArrowRight, LuAward, LuPhoneCall } from "react-icons/lu";
import { Button, Container } from "../ui";

export default function HomeHero({ phone }) {
  return (
    <section className="bg-gradient-to-br from-brand-dark via-brand to-[#14949f] text-white">
      <Container className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-sm font-semibold">
            <LuAward className="text-gold" />50+ years of trust in Dahod
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
            Everything for your <span className="text-gold">home</span>, <span className="text-gold">shop</span> and <span className="text-gold">farm</span> – under one roof.
          </h1>
          <p lang="gu" className="mt-3 text-xl font-semibold text-gold">મજબૂત બાંધકામ… વિશ્વાસ સાથે…</p>
          <p className="mt-3 max-w-xl text-white/90">
            M/s. Joravarmal Surajmal &amp; Son&apos;s supplies cement, steel, pipes, roofing, water tanks, pumps, generators and farm machinery at fair prices.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="/shop" size="lg">Browse products <LuArrowRight /></Button>
            <Button href={`tel:${phone.replace(/\s/g, "")}`} variant="outlineLight" size="lg" icon={LuPhoneCall}>Call {phone}</Button>
          </div>
        </div>
        <div className="relative">
          <img src="/images/banner.jpg" alt="Building materials, pumps and farm equipment sold by JSS" className="w-full rounded-2xl border-4 border-white/30 shadow-2xl" />
        </div>
      </Container>
    </section>
  );
}
