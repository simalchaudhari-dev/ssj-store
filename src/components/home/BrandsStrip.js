import Container from "../ui/Container";
import SectionHeading from "../ui/SectionHeading";

// Brand names used elsewhere (stats count, etc.)
export const BRANDS = ["UltraTech", "Kamdhenu", "Astral", "Kothari", "Sintex", "Honda", "Kirloskar", "CRI Pumps", "Swastik", "Falcon", "Topland", "Savalia", "Koel", "Pukhraj"];

// Logo files in /public/logos. clear: true = transparent background, so in dark mode the tile follows the theme (dark) and the logo keeps its colours.
export const BRAND_LOGOS = [
  { name: "UltraTech Cement", src: "/logos/ultratech-cement-logo.png" },
  { name: "Kamdhenu", src: "/logos/kamdhenu-group-logo.webp", clear: true },
  { name: "Honda", src: "/logos/honda-generators-and-pumps-logo-vector-Photoroom.png", clear: true },
  { name: "Kirloskar", src: "/logos/kirloskar-blue-logo.png", clear: true },
  { name: "CRI Pumps", src: "/logos/cri-logo-clear.png", clear: true },
  { name: "Falcon", src: "/logos/falcon-logopng.png", clear: true },
  { name: "Topland", src: "/logos/top-land-logo.jpg" },
  { name: "Savalia", src: "/logos/savalia-logo.png", clear: true },
];

/* Auto-scrolling row of brand logos. Pauses on hover; the second copy is hidden from screen readers. */
export default function BrandsStrip({ title = "Trusted names, genuine products" }) {
  return (
    <section className="border-y border-line bg-surface py-12">
      <Container>
        <SectionHeading center eyebrow="Our brands" title={title} />
      </Container>
      <div className="marquee overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center gap-5 pr-5">
              {BRAND_LOGOS.map((b) => (
                <li key={b.name} className="flex h-24 w-44 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line p-4 shadow-sm bg-white dark:bg-surface-2">
                  <img src={b.src} alt={copy === 0 ? b.name : ""} loading="lazy" className={`h-full w-full object-contain ${b.clear ? "dark:[filter:drop-shadow(0_0_1px_#fff)_drop-shadow(0_0_1px_#fff)]" : ""}`} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
