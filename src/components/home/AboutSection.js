import Link from "next/link";
import { LuCircleCheck } from "react-icons/lu";
import Container from "../ui/Container";
import AnimatedContent from "../reactbits/AnimatedContent";
import SectionHeading from "../ui/SectionHeading";

const POINTS = [
  "Serving Dahod district for more than 50 years",
  "Complete range of building material under one roof",
  "Farm machinery, pumps and generators for agriculture",
  "Guidance on government subsidy for farm equipment",
  "Genuine products from well-known brands",
];

export default function AboutSection({ standalone = false }) {
  return (
    <section id="about" className="scroll-mt-20 bg-surface py-14">
      <Container className="grid items-center gap-10 lg:grid-cols-2">
        <AnimatedContent direction="horizontal" reverse distance={60} duration={0.8} className="relative">
          {/* gold offset frame behind the photo */}
          <div className="absolute -bottom-3 -right-3 h-full w-full rounded-2xl border-2 border-gold/70" aria-hidden="true" />
          <div className="float-y absolute -left-3 -top-3 z-20 grid h-16 w-16 place-items-center rounded-full bg-gold text-center text-[11px] font-extrabold leading-tight text-neutral-900 shadow-lg" aria-hidden="true">50+<br />YEARS</div>
          <img src="/images/showroom.jpg" alt="JSS showroom at Limkheda" className="relative w-full rounded-2xl border border-line shadow-lg" />
        </AnimatedContent>
        <AnimatedContent direction="horizontal" distance={60} duration={0.8} delay={0.1}>
          <SectionHeading
            eyebrow="About us"
            title="Your trusted partner for building and farming"
            text="M/s. Joravarmal Surajmal & Son's is a family business at Jhalod Road, Limkheda, Dahod. For over five decades we have helped families, builders and farmers get the right material at the right price."
          />
          <ul className="space-y-2.5">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-2.5"><LuCircleCheck className="mt-0.5 shrink-0 text-xl text-brand" />{p}</li>
            ))}
          </ul>
          <p className="mt-5 rounded-xl bg-brand/10 p-4 text-sm font-semibold text-brand-dark dark:text-brand">Quality · Trust · Service</p>
          {!standalone && <Link href="/about" className="mt-4 inline-block font-bold text-brand hover:underline">Read more about us →</Link>}
        </AnimatedContent>
      </Container>
    </section>
  );
}
