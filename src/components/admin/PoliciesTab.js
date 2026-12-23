"use client";
import { useEffect, useState } from "react";
import { LuArrowDown, LuArrowUp, LuEye, LuExternalLink, LuPencil, LuPlus, LuRotateCcw, LuSave, LuTrash2 } from "react-icons/lu";
import { useShop } from "@/lib/ShopContext";
import { usePolicies, usePolicyLoader } from "@/lib/PolicyContext";
import { useConfirm } from "@/lib/ConfirmContext";
import { formatLongDate } from "@/lib/policies";
import { Button, Card, Checkbox, IconButton, Input, Loader, Note, Tabs, Textarea } from "../ui";
import PolicyBody from "../policy/PolicyBody";

const PAGES = [
  { key: "terms", label: "Terms & Conditions", href: "/terms" },
  { key: "privacy", label: "Privacy Policy", href: "/privacy" },
];
const same = (a, b) => JSON.stringify({ t: a.title, n: a.showNotice, s: a.sections }) === JSON.stringify({ t: b.title, n: b.showNotice, s: b.sections });
const clone = (x) => JSON.parse(JSON.stringify(x));

function SectionEditor({ index, total, section, onChange, onMove, onRemove }) {
  const rows = Math.min(14, Math.max(4, section.body.split("\n").length + 1));
  return (
    <Card radius="xl" tone="muted" padding="sm">
      <div className="mb-2 flex items-center gap-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold text-white">{index + 1}</span>
        <Input size="sm" aria-label={`Heading of section ${index + 1}`} value={section.heading} onChange={(e) => onChange({ heading: e.target.value })} placeholder="Section heading" />
        <div className="flex shrink-0 gap-1">
          <IconButton size="sm" icon={LuArrowUp} label="Move up" disabled={index === 0} onClick={() => onMove(-1)} className="disabled:cursor-not-allowed disabled:opacity-40" />
          <IconButton size="sm" icon={LuArrowDown} label="Move down" disabled={index === total - 1} onClick={() => onMove(1)} className="disabled:cursor-not-allowed disabled:opacity-40" />
          <IconButton size="sm" variant="danger" icon={LuTrash2} label="Delete section" onClick={onRemove} />
        </div>
      </div>
      <Textarea aria-label={`Text of section ${index + 1}`} rows={rows} value={section.body} onChange={(e) => onChange({ body: e.target.value })} className="font-mono !text-[13px] leading-relaxed" />
    </Card>
  );
}

/* Admin > Policies: edit the Terms & Conditions and Privacy Policy pages shown on the website. */
export default function PoliciesTab() {
  const { shop, toast } = useShop();
  usePolicyLoader();
  const { policies, ready, savePolicy, resetPolicy } = usePolicies();
  const confirm = useConfirm();
  const [key, setKey] = useState("terms");
  const [drafts, setDrafts] = useState(null);
  const [preview, setPreview] = useState(false);

  useEffect(() => { if (ready) setDrafts(clone(policies)); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!drafts) return <Loader block label="Loading policies…" />;

  const page = PAGES.find((p) => p.key === key);
  const draft = drafts[key];
  const saved = policies[key];
  const dirty = !same(draft, saved);
  const isDirty = (k) => drafts[k] && !same(drafts[k], policies[k]);
  const setDraft = (patch) => setDrafts({ ...drafts, [key]: { ...draft, ...patch } });
  const setSection = (i, patch) => setDraft({ sections: draft.sections.map((s, n) => (n === i ? { ...s, ...patch } : s)) });
  const moveSection = (i, d) => { const a = [...draft.sections]; [a[i], a[i + d]] = [a[i + d], a[i]]; setDraft({ sections: a }); };
  const addSection = () => setDraft({ sections: [...draft.sections, { id: "s" + Date.now().toString(36), heading: "", body: "" }] });

  const removeSection = async (i) => {
    const s = draft.sections[i];
    if (await confirm.delete(`Delete section "${s.heading || i + 1}"?`, "It will be removed from this draft. It only goes live when you save.")) setDraft({ sections: draft.sections.filter((_, n) => n !== i) });
  };
  const save = async () => {
    if (draft.sections.some((s) => !s.heading.trim())) return toast("Every section needs a heading");
    if (!draft.title.trim()) return toast("Add a page title");
    const r = await savePolicy(key, { ...clone(draft), title: draft.title.trim() });
    if (!r.ok) return toast(r.error);
    setDrafts((d) => ({ ...d, [key]: clone(r.policy) })); // pick up the ids / date the server stored
    toast(`${page.label} saved`);
  };
  const reset = async () => {
    if (!(await confirm({ title: `Restore the default ${page.label}?`, message: "Your edits to this page will be replaced with the original sample text. This cannot be undone.", confirmText: "Restore default", tone: "danger" }))) return;
    const r = await resetPolicy(key);
    if (!r.ok) return toast(r.error);
    setDrafts({ ...drafts, [key]: clone(r.policy) });
    toast("Default text restored");
  };

  return (
    <>
      <h1 className="sr-only">Policies</h1>

      <Tabs label="Policy pages" className="mb-4" value={key} onChange={(k) => { setKey(k); setPreview(false); }}
        items={PAGES.map((p) => ({ key: p.key, label: p.label, dot: isDirty(p.key) }))} />

      <Note>
        <b>Sample text.</b> The default wording is a starting point only and is not legal advice. Have it reviewed by a legal professional before relying on it.
        Formatting: a blank line starts a new paragraph, a line starting with <code>-</code> is a bullet, and <code>**text**</code> is bold. You can use <code>{"{{shop_name}}"}</code>, <code>{"{{address}}"}</code> and <code>{"{{phones}}"}</code>, which are filled in automatically.
      </Note>

      <Card padding="sm" className="mb-4 sm:p-5">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1"><Input label="Page title" value={draft.title} onChange={(e) => setDraft({ title: e.target.value })} /></div>
          <div className="mb-3 flex flex-wrap gap-2">
            <Button variant="outline" icon={preview ? LuPencil : LuEye} onClick={() => setPreview(!preview)}>{preview ? "Edit" : "Preview"}</Button>
            <Button variant="outline" icon={LuExternalLink} href={page.href} target="_blank" rel="noreferrer">View page</Button>
            <Button variant="outline" icon={LuRotateCcw} onClick={reset}>Restore default</Button>
            <Button variant="primary" icon={LuSave} onClick={save} disabled={!dirty}>Save changes</Button>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Checkbox label="Show the “sample text, not legal advice” notice on the public page" checked={draft.showNotice} onChange={(e) => setDraft({ showNotice: e.target.checked })} />
          <span className="text-xs text-mute">{dirty ? <b className="text-warn">Unsaved changes</b> : `Live · last saved ${formatLongDate(saved.updatedAt)}`}</span>
        </div>
      </Card>

      {preview ? (
        <Card padding="xl">
          <h2 className="mb-1 text-2xl font-extrabold text-heading">{draft.title}</h2>
          <p className="mb-6 text-sm text-mute">Preview of your unsaved changes</p>
          <PolicyBody sections={draft.sections} shop={shop} />
        </Card>
      ) : (
        <div className="space-y-3">
          {draft.sections.map((s, i) => (
            <SectionEditor key={s.id} index={i} total={draft.sections.length} section={s}
              onChange={(patch) => setSection(i, patch)} onMove={(d) => moveSection(i, d)} onRemove={() => removeSection(i)} />
          ))}
          <Button variant="outline" icon={LuPlus} onClick={addSection}>Add section</Button>
        </div>
      )}
    </>
  );
}
