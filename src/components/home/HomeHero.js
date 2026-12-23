"use client";
import { LuArrowRight, LuAward, LuBadgeCheck, LuPhoneCall, LuTruck, LuWrench } from "react-icons/lu";
import { Button, Container } from "../ui";
import AuroraBackdrop from "../ui/AuroraBackdrop";
import AnimatedContent from "../reactbits/AnimatedContent";
import BlurText from "../reactbits/BlurText";
import GradientText from "../reactbits/GradientText";
import Magnet from "../reactbits/Magnet";
import ShinyText from "../reactbits/ShinyText";
import TiltedCard from "../reactbits/TiltedCard";

const GOLD = ["#f5b50a", "#ffe58a", "#f5b50a"];
const Gold = ({ children }) => <GradientText colors={GOLD} animationSpeed={6}>{children}</GradientText>;

/* Small frosted-glass chip that floats up and down next to the banner */
const FloatingChip = ({ icon: Icon, children, className = "", delay = "0s" }) => (
  <div className={`float-y absolute z-20 hidden items-center gap-2 rounded-xl border border-white/25 bg-navy/75 px-3 py-2 text-sm font-semibold text-white shadow-xl backdrop-blur-md sm:flex ${className}`} style={{ animationDelay: delay }}>
    <span className="grid h-7 w-7 place-items-center rounded-lg bg-gold text-base text-neutral-900"><Icon /></span>{children}
  </div>
);

/*
 * Home hero (React Bits): aurora glow, drifting colour blobs, gradient headline words, blur-in Gujarati tagline,
 * magnetic buttons, and a banner that tilts in 3D under the pointer with floating chips around it.
 */
export default function HomeHero({ phone }) {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-brand-dark via-brand to-[#14949f] pb-10 text-white lg:pb-14">
      <AuroraBackdrop />
      {/* drifting blobs + a slowly turning ring: pure decoration */}
      <div className="float-blob pointer-events-none absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-gold/25 blur-3xl" aria-hidden="true" />
      <div className="float-blob pointer-events-none absolute -bottom-20 right-10 -z-10 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl [animation-delay:-6s]" aria-hidden="true" />
      <svg className="spin-slow pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 opacity-30" viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <circle cx="100" cy="100" r="92" stroke="#fff" strokeWidth="1" strokeDasharray="3 9" />
        <circle cx="100" cy="100" r="68" stroke="#f5b50a" strokeWidth="1.2" strokeDasharray="14 10" />
        <circle cx="100" cy="100" r="44" stroke="#fff" strokeWidth="1" strokeDasharray="2 6" />
      </svg>

      <Container className="grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-20">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-sm font-semibold backdrop-blur">
            <LuAward className="text-gold" /><ShinyText text="50+ years of trust in Dahod" color="#ffffff" shineColor="#f5b50a" speed={3} />
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
            Everything for your <Gold>home</Gold>, <Gold>shop</Gold> and <Gold>farm</Gold> – under one roof.
          </h1>
          <div lang="gu" className="mt-3">
            <BlurText text="મજબૂત બાંધકામ… વિશ્વાસ સાથે…" className="text-xl font-semibold" color="#f5b50a" delay={160} animateBy="words" direction="top" />
          </div>
          <p className="mt-3 max-w-xl text-white/90">
            M/s. Joravarmal Surajmal &amp; Son&apos;s supplies cement, steel, pipes, roofing, water tanks, pumps, generators and farm machinery at fair prices.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Magnet padding={50} magnetStrength={5}><Button href="/shop" size="lg">Browse products <LuArrowRight /></Button></Magnet>
            <Magnet padding={50} magnetStrength={5}><Button href={`tel:${phone.replace(/\s/g, "")}`} variant="outlineLight" size="lg" icon={LuPhoneCall}>Call {phone}</Button></Magnet>
          </div>
        </div>

        <AnimatedContent direction="horizontal" distance={70} duration={0.9} blur={6} className="relative">
          <div className="relative mx-auto w-full max-w-[640px]">
            <TiltedCard
              imageSrc="/images/banner.jpg" altText="Building materials, pumps and farm equipment sold by JSS"
              containerWidth="100%" containerHeight="auto" imageWidth="100%" imageHeight="100%" style={{ aspectRatio: "1247 / 624" }}
              rotateAmplitude={9} scaleOnHover={1.03} glare={0.35} shadow={0.6} showTooltip={false} flipOnClick={false} radius={16} gyroscope={false}
            />
            <FloatingChip icon={LuBadgeCheck} className="-left-4 top-6 lg:-left-8">Genuine brands</FloatingChip>
            <FloatingChip icon={LuTruck} className="-right-3 top-1/3 lg:-right-8" delay="-1.6s">Delivery in Dahod</FloatingChip>
            <FloatingChip icon={LuWrench} className="-bottom-4 left-10" delay="-3.2s">Farm &amp; building</FloatingChip>
          </div>
        </AnimatedContent>
      </Container>
    </section>
  );
}
