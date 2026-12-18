import Container from "../ui/Container";
import SectionHeading from "../ui/SectionHeading";

// Brands shown on the client's own banner
export const BRANDS = ["UltraTech", "Kamdhenu", "Astral", "Kothari", "Sintex", "Honda", "Kirloskar", "CRI Pumps", "Swastik", "Falcon", "Topland", "Savalia", "Koel", "Pukhraj"];

export default function BrandsStrip() {
  return (
    <section className="border-y border-line bg-surface py-12">
      <Container>
        <SectionHeading center eyebrow="Our brands" title="Trusted names, genuine products" />
        <div className="flex flex-wrap justify-center gap-3">
          {BRANDS.map((b) => (
            <span key={b} className="rounded-full border border-line bg-surface-2 px-5 py-2 text-sm font-bold text-heading">{b}</span>
          ))}
        </div>
      </Container>
    </section>
  );
}
