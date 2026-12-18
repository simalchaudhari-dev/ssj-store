import { LuCircleCheck } from "react-icons/lu";
import Container from "../ui/Container";
import SectionHeading from "../ui/SectionHeading";

const POINTS = [
  "Serving Dahod district for more than 50 years",
  "Complete range of building material under one roof",
  "Farm machinery, pumps and generators for agriculture",
  "Guidance on government subsidy for farm equipment",
  "Genuine products from well-known brands",
];

export default function AboutSection() {
  return (
    <section id="about" className="scroll-mt-20 bg-surface py-14">
      <Container className="grid items-center gap-10 lg:grid-cols-2">
        <img src="/images/showroom.jpg" alt="JSS showroom at Limkheda" className="w-full rounded-2xl border border-line shadow-lg" />
        <div>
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
        </div>
      </Container>
    </section>
  );
}
