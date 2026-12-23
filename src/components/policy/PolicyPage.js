"use client";
import Link from "next/link";
import { LuInfo, LuPrinter } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { usePolicies, usePolicyLoader } from "@/lib/PolicyContext";
import { formatLongDate } from "@/lib/policies";
import { Button, Card, Container } from "../ui";
import PolicyBody from "./PolicyBody";

const OTHER = { terms: { href: "/privacy", label: "Privacy Policy" }, privacy: { href: "/terms", label: "Terms & Conditions" } };

/* Public page for one policy (policyKey: "terms" | "privacy"): header band, table of contents, content. */
export default function PolicyPage({ policyKey }) {
  const { shop } = useShop();
  usePolicyLoader();
  const { policies } = usePolicies();
  const p = policies[policyKey];
  const other = OTHER[policyKey];

  return (
    <>
      <section className="bg-gradient-to-r from-brand-dark to-brand text-white print:hidden">
        <Container className="py-8">
          <nav className="mb-1 text-sm text-white/80"><Link href="/" className="hover:underline">Home</Link> / {p.title}</nav>
          <h1 className="text-3xl font-extrabold">{p.title}</h1>
          <p className="text-white/85">Last updated: {formatLongDate(p.updatedAt)}</p>
        </Container>
      </section>

      <Container className="grid grid-cols-[minmax(0,1fr)] gap-8 py-8 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="print:hidden lg:sticky lg:top-24 lg:self-start">
          <Card as="details" padding="sm" open>
            <summary className="cursor-pointer font-bold text-heading lg:pointer-events-none">On this page</summary>
            <ol className="mt-3 space-y-1.5 text-sm">
              {p.sections.map((s, i) => (
                <li key={s.id}><a href={`#s-${s.id}`} className="block rounded-md px-2 py-1 text-ink-2 hover:bg-brand/10 hover:text-brand"><span className="mr-1.5 text-mute">{i + 1}.</span>{s.heading}</a></li>
              ))}
            </ol>
          </Card>
        </aside>

        <Card as="article" padding="xl" className="print:border-0 print:p-0">
          <h1 className="mb-1 hidden text-2xl font-extrabold print:block">{p.title} – {shop.name}</h1>
          <p className="mb-6 hidden text-sm print:block">Last updated: {formatLongDate(p.updatedAt)}</p>
          <PolicyBody sections={p.sections} shop={shop} />

          {p.showNotice && (
            <p className="mt-10 flex gap-2 rounded-xl bg-warn-bg p-3.5 text-sm text-ink">
              <LuInfo className="mt-0.5 shrink-0 text-lg text-warn" />
              <span>This is sample text prepared for this demo website. It is not legal advice and should be reviewed by a legal professional before it is relied on.</span>
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 print:hidden">
            <span className="text-sm text-ink-2">See also: <Link href={other.href} className="font-bold text-brand hover:underline">{other.label}</Link></span>
            <Button variant="outline" icon={LuPrinter} onClick={() => window.print()}>Print</Button>
          </div>
        </Card>
      </Container>
    </>
  );
}
