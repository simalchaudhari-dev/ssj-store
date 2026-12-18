"use client";
import { useState } from "react";
import Link from "next/link";
import { LuArrowLeft, LuLock } from "react-icons/lu";
import Button from "../ui/Button";
import Note from "../ui/Note";
import ThemeToggle from "../ui/ThemeToggle";
import { Field, Input } from "../ui/Field";
import { ADMIN_CREDENTIALS } from "./constants";

export default function LoginForm({ onSuccess }) {
  const [error, setError] = useState("");
  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    if (f.get("u") === ADMIN_CREDENTIALS.user && f.get("p") === ADMIN_CREDENTIALS.pass) onSuccess();
    else setError("Wrong username or password.");
  };
  return (
    <div className="relative grid min-h-screen place-items-center bg-gradient-to-br from-brand-dark to-navy">
      <ThemeToggle className="absolute right-4 top-4" />
      <form onSubmit={submit} className="w-[min(380px,92%)] rounded-2xl bg-surface p-8">
        <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-brand/10 text-2xl text-brand"><LuLock /></span>
        <h2 className="text-2xl font-bold text-heading">JSS Admin</h2>
        <p className="mb-4 text-mute">Sign in to manage your store</p>
        <Field label="Username"><Input name="u" defaultValue="admin" required /></Field>
        <Field label="Password"><Input name="p" type="password" placeholder="admin123" required /></Field>
        <Note>Demo login: <b>admin</b> / <b>admin123</b></Note>
        {error && <p className="mb-2 text-[13px] text-danger">{error}</p>}
        <Button variant="primary" full>Login</Button>
        <Link href="/" className="mt-3 flex items-center justify-center gap-1 text-brand"><LuArrowLeft />Back to store</Link>
      </form>
    </div>
  );
}
