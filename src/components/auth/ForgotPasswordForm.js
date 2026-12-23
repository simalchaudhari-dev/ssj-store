"use client";
import { useState } from "react";
import Link from "next/link";
import { LuArrowLeft, LuCircleCheck, LuMail } from "react-icons/lu";
import { useAuth } from "@/lib/AuthContext";
import { Button, Input, LinkButton, Note, OtpInput } from "../ui";
import PasswordInput from "../ui/PasswordInput";
import AuthShell from "./AuthShell";
import PasswordStrength, { PASSWORD_RULE, isAcceptablePassword } from "./PasswordStrength";

/* Four steps: 1 email -> 2 verify the 6-digit code (sent by email) -> 3 choose a new password -> 4 done. */
export default function ForgotPasswordForm() {
  const { requestReset, verifyCode, resetPassword } = useAuth();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [code, setCode] = useState("");
  const [token, setToken] = useState("");
  const [f, setF] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);

  const sendCode = async (e) => {
    e?.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErrors({ email: "Enter a valid email address" });
    setBusy(true);
    const r = await requestReset(email);
    setBusy(false);
    if (!r.ok) return setErrors({ email: r.error });
    setErrors({}); setDemoCode(r.code || ""); setCode(""); setStep(2);
  };

  const resend = async () => {
    setBusy(true);
    const r = await requestReset(email);
    setBusy(false);
    if (r.ok) { setDemoCode(r.code || ""); setResent(true); setTimeout(() => setResent(false), 4000); }
  };

  const verify = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) return setErrors({ code: "Enter the 6-digit code" });
    setBusy(true);
    const r = await verifyCode({ email, code });
    setBusy(false);
    if (!r.ok) return setErrors({ code: r.error });
    setErrors({}); setToken(r.token); setStep(3);
  };

  const reset = async (e) => {
    e.preventDefault();
    const er = {};
    if (!isAcceptablePassword(f.password)) er.password = PASSWORD_RULE;
    if (f.confirm !== f.password) er.confirm = "Passwords do not match";
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    const r = await resetPassword({ email, token, password: f.password });
    setBusy(false);
    if (!r.ok) {
      if (r.expired) { setCode(""); setToken(""); setStep(2); return setErrors({ code: "Your verification expired. Please enter a new code." }); }
      return setErrors({ [r.field || "password"]: r.error });
    }
    setStep(4);
  };

  const back = <Link href="/login" className="inline-flex items-center gap-1 font-bold text-brand hover:underline"><LuArrowLeft />Back to log in</Link>;

  if (step === 4) {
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

  if (step === 3) {
    return (
      <AuthShell title="Create a new password" subtitle="Your email is verified. Choose a new password for your account." footer={back}>
        <form onSubmit={reset} noValidate>
          <PasswordInput label="New password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={errors.password} autoComplete="new-password" required />
          <PasswordStrength password={f.password} />
          <PasswordInput label="Confirm new password" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} error={errors.confirm} autoComplete="new-password" required />
          <Button variant="primary" size="lg" full loading={busy}>Reset password</Button>
        </form>
      </AuthShell>
    );
  }

  if (step === 2) {
    return (
      <AuthShell title="Check your email" subtitle={`If an account exists for ${email}, we have emailed a 6-digit code.`} footer={back}>
        {demoCode
          ? <Note><b>Testing only:</b> email (SMTP) is not set up on this server, so the code is shown here: <b className="text-base tracking-widest">{demoCode}</b></Note>
          : <Note>The code is valid for 10 minutes. Check your spam folder if it does not arrive in a minute or two.</Note>}
        <form onSubmit={verify} noValidate>
          <OtpInput label="Enter the 6-digit code" value={code} onChange={(v) => { setCode(v); setErrors({}); }} error={errors.code} autoFocus />
          <Button variant="primary" size="lg" full loading={busy} disabled={code.length !== 6} className="mt-1">Verify code</Button>
        </form>
        <div className="mt-3 flex items-center justify-between text-sm">
          <LinkButton onClick={() => { setStep(1); setErrors({}); }}>Use a different email</LinkButton>
          {resent ? <span className="text-success">New code requested</span> : <LinkButton onClick={resend}>Resend code</LinkButton>}
        </div>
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
