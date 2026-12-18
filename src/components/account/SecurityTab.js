"use client";
import { useState } from "react";
import { LuLogOut } from "react-icons/lu";
import { useAuth } from "@/lib/AuthContext";
import { useShop } from "@/lib/ShopContext";
import { Button } from "../ui";
import PasswordInput from "../ui/PasswordInput";
import PasswordStrength, { PASSWORD_RULE, isAcceptablePassword } from "../auth/PasswordStrength";

export default function SecurityTab() {
  const { changePassword, logout } = useAuth();
  const { toast } = useShop();
  const [f, setF] = useState({ current: "", next: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setErrors({ ...errors, [k]: undefined }); };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (!f.current) e.current = "Enter your current password";
    if (!isAcceptablePassword(f.next)) e.next = PASSWORD_RULE;
    if (f.next && f.next === f.current) e.next = "New password must be different from the current one";
    if (f.confirm !== f.next) e.confirm = "Passwords do not match";
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const r = await changePassword({ current: f.current, next: f.next });
    setBusy(false);
    if (!r.ok) return setErrors({ [r.field || "current"]: r.error });
    setF({ current: "", next: "", confirm: "" });
    toast("Password changed");
  };

  return (
    <div className="max-w-md">
      <form onSubmit={submit} noValidate>
        <h2 className="mb-4 text-lg font-bold text-heading">Change password</h2>
        <PasswordInput label="Current password" value={f.current} onChange={set("current")} error={errors.current} required />
        <PasswordInput label="New password" value={f.next} onChange={set("next")} error={errors.next} autoComplete="new-password" required />
        <PasswordStrength password={f.next} />
        <PasswordInput label="Confirm new password" value={f.confirm} onChange={set("confirm")} error={errors.confirm} autoComplete="new-password" required />
        <Button variant="primary" loading={busy}>Update password</Button>
      </form>
      <hr className="my-7 border-line" />
      <h2 className="mb-1 text-lg font-bold text-heading">Log out</h2>
      <p className="mb-3 text-sm text-mute">Sign out of your account on this device.</p>
      <Button variant="outline" icon={LuLogOut} onClick={logout}>Log out</Button>
    </div>
  );
}
