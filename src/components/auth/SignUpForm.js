"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuMail, LuPhone, LuUser } from "react-icons/lu";
import { useAuth } from "@/lib/AuthContext";
import { Button, Checkbox, Input } from "../ui";
import PasswordInput from "../ui/PasswordInput";
import AuthShell from "./AuthShell";
import PasswordStrength, { PASSWORD_RULE, isAcceptablePassword } from "./PasswordStrength";

const digits = (s, n) => s.replace(/\D/g, "").slice(0, n);

export default function SignUpForm({ next = "" }) {
  const { register, user, ready } = useAuth();
  const router = useRouter();
  const [f, setF] = useState({ name: "", phone: "", email: "", password: "", confirm: "", terms: false });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const target = next || "/account";

  useEffect(() => { if (ready && user && !busy) router.replace(target); }, [ready, user, busy, router, target]);
  const set = (k, fn = (v) => v) => (e) => { setF({ ...f, [k]: fn(e.target.value) }); setErrors({ ...errors, [k]: undefined }); };

  const validate = () => {
    const e = {};
    if (f.name.trim().length < 2) e.name = "Enter your full name";
    if (!/^[6-9]\d{9}$/.test(f.phone)) e.phone = "Enter a valid 10-digit mobile number";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email address";
    if (!isAcceptablePassword(f.password)) e.password = PASSWORD_RULE;
    if (f.confirm !== f.password) e.confirm = "Passwords do not match";
    if (!f.terms) e.terms = "Please accept the terms to continue";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const r = await register(f);
    if (!r.ok) { setBusy(false); return setErrors({ [r.field || "email"]: r.error }); }
    router.push(target);
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute."
      footer={<>Already have an account? <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-bold text-brand hover:underline">Log in</Link></>}>
      <form onSubmit={submit} noValidate>
        <Input label="Full name" icon={LuUser} value={f.name} onChange={set("name")} error={errors.name} autoComplete="name" required />
        <div className="grid gap-x-3 sm:grid-cols-2">
          <Input label="Mobile number" icon={LuPhone} value={f.phone} onChange={set("phone", (v) => digits(v, 10))} error={errors.phone} inputMode="numeric" placeholder="10 digits" autoComplete="tel" required />
          <Input label="Email" icon={LuMail} type="email" value={f.email} onChange={set("email")} error={errors.email} autoComplete="email" required />
        </div>
        <PasswordInput label="Password" value={f.password} onChange={set("password")} error={errors.password} autoComplete="new-password" required />
        <PasswordStrength password={f.password} />
        <PasswordInput label="Confirm password" value={f.confirm} onChange={set("confirm")} error={errors.confirm} autoComplete="new-password" required />
        <div className="mb-4">
          <Checkbox label={<>I agree to the <Link href="/terms" target="_blank" className="text-brand underline">Terms &amp; Conditions</Link> and <Link href="/privacy" target="_blank" className="text-brand underline">Privacy Policy</Link></>} hint="Demo site: no real data is collected." checked={f.terms} onChange={(e) => { setF({ ...f, terms: e.target.checked }); setErrors({ ...errors, terms: undefined }); }} />
          {errors.terms && <p className="mt-1 text-xs text-danger">{errors.terms}</p>}
        </div>
        <Button variant="primary" size="lg" full loading={busy}>Create account</Button>
      </form>
    </AuthShell>
  );
}
