import { LuShieldCheck, LuTruck, LuIndianRupee, LuLandmark } from "react-icons/lu";
import Container from "../ui/Container";
import SectionHeading from "../ui/SectionHeading";
import AnimatedContent from "../reactbits/AnimatedContent";
import DotGrid from "../reactbits/DotGrid";
import SpotlightCard from "../reactbits/SpotlightCard";

const ITEMS = [
  { Icon: LuShieldCheck, title: "Quality assured", text: "Genuine products from UltraTech, Kamdhenu, Astral, Sintex, Honda, Kirloskar and more." },
  { Icon: LuTruck, title: "Delivery in Dahod", text: "Doorstep delivery for bulk building material orders." },
  { Icon: LuIndianRupee, title: "Fair prices", text: "Competitive rates on the full range, all under one roof." },
  { Icon: LuLandmark, title: "Subsidy guidance", text: "Help with government subsidy on farm equipment." },
];

/* Dark section: each card gets a gold spotlight that follows the pointer (React Bits SpotlightCard). */
export default function WhyUs() {
  return (
    <section className="relative isolate overflow-hidden bg-navy py-14">
      {/* dots that lean away from the pointer and glow gold near it */}
      <div className="absolute inset-0 -z-10 opacity-70" aria-hidden="true">
        <DotGrid dotSize={4} gap={22} baseColor="#1d3850" activeColor="#f5b50a" proximity={120} shockRadius={220} shockStrength={4} />
      </div>
      <Container>
        <SectionHeading light center eyebrow="Why JSS" title="Why customers stay with us for decades" />
        <AnimatedContent stagger={0.1} distance={40} duration={0.7} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ITEMS.map(({ Icon, title, text }) => (
            <SpotlightCard key={title} theme="dark" spotlightColor="#f5b50a" intensity={0.22} spotlightSize={260}
              style={{ "--spotlight-card-surface": "rgba(255,255,255,0.05)" }} className="p-6 text-center text-slate-300">
              <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-gold text-2xl text-neutral-900"><Icon /></span>
              <b className="mb-1 block text-lg text-white">{title}</b>{text}
            </SpotlightCard>
          ))}
        </AnimatedContent>
      </Container>
    </section>
  );
}
