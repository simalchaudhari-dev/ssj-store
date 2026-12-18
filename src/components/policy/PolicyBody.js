import { fillTokens, parseBody } from "@/lib/policies";

/* **bold** inside a line -> <strong>; everything else stays plain text (no HTML is ever injected) */
function Inline({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i} className="font-bold text-heading">{part.slice(2, -2)}</strong> : part);
}

/** Renders a policy's sections. Used by the public pages and by the admin preview. */
export default function PolicyBody({ sections, shop }) {
  return (
    <div className="space-y-9">
      {sections.map((s, i) => (
        <section key={s.id} id={`s-${s.id}`} className="scroll-mt-28">
          <h2 className="mb-3 text-xl font-bold text-heading"><span className="mr-2 text-brand">{i + 1}.</span>{s.heading}</h2>
          <div className="space-y-3 leading-relaxed text-ink">
            {parseBody(fillTokens(s.body, shop)).map((b, k) =>
              b.type === "ul"
                ? <ul key={k} className="list-disc space-y-1.5 pl-5 marker:text-brand">{b.items.map((it, n) => <li key={n}><Inline text={it} /></li>)}</ul>
                : <p key={k} className="whitespace-pre-line"><Inline text={b.text} /></p>)}
          </div>
        </section>
      ))}
    </div>
  );
}
