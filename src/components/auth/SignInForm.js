"use client";
import { useState } from "react";
import Link from "next/link";
import { LuUser } from "react-icons/lu";
import { useAuth } from "@/lib/AuthContext";
import { Button, Checkbox, Input, LinkButton, Note } from "../ui";
import PasswordInput from "../ui/PasswordInput";
import { ADMIN_CREDENTIALS } from "../admin/constants";
import AuthShell from "./AuthShell";

export default function SignInForm({ next = "" }) {
  const { login, loginAdmin } = useAuth();
  const [f, setF] = useState({ identifier: "", password: "", remember: true });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // After a successful login the auth pages' guard (GuestOnly) sends each role to its own panel.
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    // Not an email or a mobile number -> it is the admin username.
    const id = f.identifier.trim();
    const isAdmin = !id.includes("@") && !/^\d{10}$/.test(id);
    const r = isAdmin ? await loginAdmin({ username: id, password: f.password }) : await login(f);
    setBusy(false);
    if (!r.ok) setError(r.error);
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see your orders and check out faster."
      footer={<>New to JSS? <Link href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-bold text-brand hover:underline">Create an account</Link></>}>
      <form onSubmit={submit} noValidate>
        <Input label="Email or mobile number" icon={LuUser} value={f.identifier} onChange={(e) => setF({ ...f, identifier: e.target.value })} autoComplete="username" required />
        <PasswordInput label="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <Checkbox label="Keep me logged in" checked={f.remember} onChange={(e) => setF({ ...f, remember: e.target.checked })} />
          <Link href="/forgot-password" className="text-sm font-semibold text-brand hover:underline">Forgot password?</Link>
        </div>
        {error && <p role="alert" className="mb-3 rounded-lg bg-danger-bg px-3 py-2 text-sm text-danger">{error}</p>}
        <Button variant="primary" size="lg" full loading={busy} disabled={!f.identifier || !f.password}>Log in</Button>
      </form>
      <Note>
        <b>Admin panel (testing):</b> {ADMIN_CREDENTIALS.user} / {ADMIN_CREDENTIALS.pass}{" "}
        <LinkButton className="underline" onClick={() => setF({ ...f, identifier: ADMIN_CREDENTIALS.user, password: ADMIN_CREDENTIALS.pass })}>Fill it in</LinkButton>
      </Note>
    </AuthShell>
  );
}
