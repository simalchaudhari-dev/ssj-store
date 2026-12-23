"use client";
import { useCallback, useEffect, useState } from "react";
import { LuEye, LuEyeOff, LuImage, LuLock, LuMail, LuRotateCcw, LuSave } from "react-icons/lu";
import { useToast } from "@/lib/ToastContext";
import { Button, Card, FormField, Input, Loader, Note, Tabs } from "../ui";

const GROUP_ICON = { smtp: LuMail, cloudinary: LuImage };
const SOURCE = {
  database: { text: "Saved here", cls: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300" },
  env: { text: "From .env", cls: "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300" },
  unset: { text: "Not set", cls: "bg-slate-200 text-slate-600 dark:bg-slate-600/40 dark:text-slate-300" },
};

/*
 * Everything to and from the Settings API is AES-GCM encrypted ({ enc }), so the Network tab shows no readable settings.
 * The key comes from GET /api/admin/integrations/channel (see src/server/channel.js). This hides the data from casual viewing only.
 */
const b64 = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (t) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
let channel = null;

async function getChannel(fresh) {
  if (channel && !fresh && Date.now() - channel.at < 11 * 3600_000) return channel;
  const res = await fetch("/api/admin/integrations/channel", { credentials: "same-origin", cache: "no-store" });
  if (!res.ok) throw new Error("channel");
  const d = await res.json();
  const key = await crypto.subtle.importKey("raw", unb64(d.key), "AES-GCM", false, ["encrypt", "decrypt"]);
  return (channel = { id: d.id, key, at: Date.now() });
}

async function sealBody(key, data) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(JSON.stringify(data))));
  return { enc: b64(new Uint8Array([...iv, ...ct])) };
}

async function openBody(key, text) {
  const bytes = unb64(text);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(0, 12) }, key, bytes.slice(12));
  return JSON.parse(new TextDecoder().decode(plain));
}

/** One encrypted call. Returns { ok, data } or { ok: false, status, error, fields }. */
async function secure(method, path, payload, retry = true) {
  try {
    const ch = await getChannel();
    const res = await fetch(path, {
      method, credentials: "same-origin", cache: "no-store",
      headers: { "x-chan": ch.id, ...(payload ? { "Content-Type": "application/json" } : {}) },
      body: payload ? JSON.stringify(await sealBody(ch.key, payload)) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, data: await openBody(ch.key, data.enc) };
    if (retry && data?.error?.code === "CHANNEL_EXPIRED") { channel = null; return secure(method, path, payload, false); }
    return { ok: false, status: res.status, error: data?.error?.message || "Something went wrong. Please try again.", fields: data?.error?.fields || {} };
  } catch (e) {
    return { ok: false, status: 0, error: "Could not reach the server. Check your connection and try again.", fields: {} };
  }
}

const request = async (method, body) => {
  const r = await secure(method, "/api/admin/integrations", body);
  return r.ok ? { ok: true, groups: r.data.groups } : r;
};

/** The saved value of one secret (fetched only when the eye button is pressed). */
async function revealSecret(key) {
  const r = await secure("POST", "/api/admin/integrations/reveal", { key });
  return r.ok ? { ok: true, value: r.data.value } : { ok: false, error: r.error };
}

/*
 * A password / API key / API secret field. The list from the server never contains the secret itself: the field shows dots.
 * The eye fetches just this secret (over the encrypted channel). Typing a new value replaces it on save.
 */
function SecretField({ f, label, draftValue, onChange, error }) {
  const [shown, setShown] = useState(false);
  const [revealed, setRevealed] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const edited = draftValue !== undefined;
  const value = edited ? draftValue : revealed ?? "";

  const eye = async () => {
    if (edited || revealed !== null || !f.set) return setShown((v) => !v);
    setBusy(true);
    const r = await revealSecret(f.key);
    setBusy(false);
    if (!r.ok) return toast.error(r.error, { title: "Could not show the value" });
    setRevealed(r.value); setShown(true);
  };

  return (
    <>
      <FormField label={label} error={error} hint={f.hint}>
        <span className="relative block">
          <Input icon={LuLock} type={shown ? "text" : "password"} autoComplete="new-password" invalid={!!error} className="pr-10" value={value}
            placeholder={f.set && !edited && revealed === null ? "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022 saved" : "Not set"}
            onChange={(e) => onChange(e.target.value)} />
          <button type="button" onClick={eye} disabled={busy} aria-label={shown ? "Hide value" : "Show value"} aria-pressed={shown}
            className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-lg text-mute hover:text-heading">
            {shown ? <LuEyeOff /> : <LuEye />}
          </button>
        </span>
      </FormField>
    </>
  );
}

/*
 * Admin > Settings: only the environment variables (email SMTP and Cloudinary images).
 * Saved values are stored encrypted in the database. The password, API key and API secret are not sent with the list:
 * the eye button asks for the admin password and then fetches just that secret.
 */
export default function SettingsTab() {
  const toast = useToast();
  const [groups, setGroups] = useState(null);
  const [draft, setDraft] = useState({}); // key -> new text, or null = go back to .env
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("smtp");
  const [version, setVersion] = useState(0); // bumped after a save / load so revealed secrets are forgotten

  const load = useCallback(async () => {
    const r = await request("GET");
    if (!r.ok) return toast.error(r.error, { title: "Could not load settings" });
    setGroups(r.groups); setDraft({}); setErrors({}); setVersion((v) => v + 1);
  }, [toast]);
  useEffect(() => { load(); }, [load]);

  if (!groups) return <Loader block label="Loading settings…" />;

  const dirty = Object.keys(draft).length > 0;
  const active = groups.find((g) => g.id === tab) || groups[0];
  const tabItems = groups.map((g) => ({ key: g.id, label: g.title, icon: GROUP_ICON[g.id], dot: g.fields.some((f) => Object.hasOwn(draft, f.key)) }));
  const edit = (key, value) => { setDraft((d) => ({ ...d, [key]: value })); setErrors((e) => ({ ...e, [key]: undefined })); };
  const unedit = (key) => setDraft((d) => { const n = { ...d }; delete n[key]; return n; });

  const save = async (ev) => {
    ev.preventDefault();
    if (!dirty) return;
    setBusy(true);
    const r = await request("PATCH", { values: draft });
    setBusy(false);
    if (!r.ok) {
      setErrors(r.fields);
      return toast[r.status === 0 || r.status >= 500 ? "error" : "warning"](r.error, { title: "Settings not saved" });
    }
    setGroups(r.groups); setDraft({}); setErrors({}); setVersion((v) => v + 1);
    toast.success("Settings saved. They are used straight away.");
  };

  return (
    <form onSubmit={save} noValidate className="mx-auto max-w-3xl space-y-5">
      <Note>A value saved here is stored encrypted in the database and is used instead of the one in <b>.env</b>. The password, API key and API secret are not sent with this page: click the eye to fetch and show one.</Note>

      <Tabs label="Settings sections" items={tabItems} value={active.id} onChange={setTab} />

      {[active].map((g) => {
        const Icon = GROUP_ICON[g.id];
        return (
          <Card key={g.id} padding="lg">
            <h2 className="flex items-center gap-2 text-lg font-bold text-heading">{Icon && <Icon className="text-brand" />}{g.title}</h2>
            <p className="mb-4 mt-0.5 text-sm text-mute">{g.text}</p>
            <div className="grid gap-x-4 sm:grid-cols-2">
              {g.fields.map((f) => {
                const changed = Object.hasOwn(draft, f.key);
                const reverting = changed && draft[f.key] === null;
                const src = SOURCE[f.source];
                const shown = changed && !reverting ? draft[f.key] : f.value;
                const label = <span className="flex flex-wrap items-center gap-2">{f.label}<code className="text-[11px] font-normal text-mute">{f.key}</code></span>;
                return (
                  <div key={f.key} className={f.hint && f.hint.length > 70 ? "sm:col-span-2" : ""}>
                    {f.secret ? (
                      <SecretField key={`${f.key}-${version}`} f={f} label={label} draftValue={changed ? draft[f.key] : undefined} onChange={(v) => edit(f.key, v)} error={errors[f.key]} />
                    ) : (
                      <Input
                        autoComplete="off"
                        label={label}
                        value={reverting ? "" : shown}
                        disabled={reverting}
                        placeholder={f.placeholder}
                        onChange={(e) => edit(f.key, e.target.value)}
                        error={errors[f.key]}
                        hint={reverting ? "Will go back to the value in .env when you save." : f.hint}
                      />
                    )}
                    <div className="-mt-2 mb-3 flex items-center gap-2 text-xs">
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${src.cls}`}>{src.text}</span>
                      {f.source === "database" && !f.dbOnly && !reverting && (
                        <button type="button" onClick={() => edit(f.key, null)} className="inline-flex cursor-pointer items-center gap-1 font-semibold text-brand hover:underline"><LuRotateCcw />Use .env value</button>
                      )}
                      {reverting && <button type="button" onClick={() => unedit(f.key)} className="cursor-pointer font-semibold text-brand hover:underline">Undo</button>}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-end gap-3 rounded-xl border border-line bg-surface/95 p-3 shadow-lg backdrop-blur">
        <span className="mr-auto text-sm text-mute">{dirty ? "You have unsaved changes." : "All changes saved."}</span>
        <Button type="button" variant="outline" disabled={!dirty || busy} onClick={() => { setDraft({}); setErrors({}); }}>Discard</Button>
        <Button variant="primary" icon={LuSave} loading={busy} disabled={!dirty}>Save settings</Button>
      </div>
    </form>
  );
}
