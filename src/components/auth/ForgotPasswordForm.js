"use client";
import { useState } from "react";
import Link from "next/link";
import { LuArrowLeft, LuCircleCheck, LuMail } from "react-icons/lu";
import { useAuth } from "@/lib/AuthContext";
import { Button, Input, LinkButton, Note } from "../ui";
import PasswordInput from "../ui/PasswordInput";
import AuthShell from "./AuthShell";
import PasswordStrength, { PASSWORD_RULE, isAcceptablePassword } from "./PasswordStrength";

/* Three steps: email -> 6-digit code + new password -> done. (No email service in the demo: the code is shown on screen.) */
export default function ForgotPasswordForm() {
  const { requestReset, resetPassword } = useAuth();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [f, setF] = useState({ code: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const sendCode = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErrors({ email: "Enter a valid email address" });
    setBusy(true);
    const r = await requestReset(email);
    setBusy(false);
    setErrors({}); setDemoCode(r.code || ""); setStep(2);
  };

  const reset = async (e) => {
    e.preventDefault();
    const er = {};
    if (!/^\d{6}$/.test(f.code.trim())) er.code = "Enter the 6-digit code";
    if (!isAcceptablePassword(f.password)) er.password = PASSWORD_RULE;
    if (f.confirm !== f.password) er.confirm = "Passwords do not match";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    const r = await resetPassword({ email, code: f.code, password: f.password });
    setBusy(false);
    if (!r.ok) return setErrors({ [r.field || "code"]: r.error });
    setStep(3);
  };

  const back = <Link href="/login" className="inline-flex items-center gap-1 font-bold text-brand hover:underline"><LuArrowLeft />Back to log in</Link>;

  if (step === 3) {
    return (
      <AuthShell title="Password updated" footer={back}>
        <div className="flex flex-col items-center py-4 text-center">
          <LuCircleCheck className="text-6xl text-success" />
          <p className="mt-3 text-ink-2">Your password has been changed. You can now log in with the new password.</p>
          <Button href="/login" variant="primary" size="lg" full className="mt-5">Go to log in</Button>
        </div>
      </AuthShell>
    );
  }

  if (step === 2) {
    return (
      <AuthShell title="Check your email" subtitle={`If an account exists for ${email}, we have sent a 6-digit code.`} footer={back}>
        {demoCode ? <Note><b>Demo:</b> no email is sent on this demo site. Your code is <b className="text-base tracking-widest">{demoCode}</b></Note>
          : <Note><b>Demo:</b> no account was found for this email, so no code was created. Go back and try another email.</Note>}
        <form onSubmit={reset} noValidate>
          <Input label="6-digit code" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.replace(/\D/g, "").slice(0, 6) })} error={errors.code} inputMode="numeric" autoComplete="one-time-code" placeholder="123456" required />
          <PasswordInput label="New password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={errors.password} autoComplete="new-password" required />
          <PasswordStrength password={f.password} />
          <PasswordInput label="Confirm new password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} error={errors.confirm} autoComplete="new-password" required />
          <Button variant="primary" size="lg" full loading={busy}>Reset password</Button>
        </form>
        <LinkButton className="mt-3 w-full text-center text-sm" onClick={() => { setStep(1); setErrors({}); }}>Use a different email</LinkButton>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your email and we will send you a code to reset it." footer={back}>
      <form onSubmit={sendCode} noValidate>
        <Input label="Email" icon={LuMail} type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors({}); }} error={errors.email} autoComplete="email" required />
        <Button variant="primary" size="lg" full loading={busy}>Send code</Button>
      </form>
    </AuthShell>
  );
}
