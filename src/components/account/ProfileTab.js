"use client";
import { useState } from "react";
import { LuMail, LuPhone, LuSave, LuUser } from "react-icons/lu";
import { useAuth } from "@/lib/AuthContext";
import { useShop } from "@/lib/ShopContext";
import { Button, Input, Textarea } from "../ui";

const digits = (s, n) => s.replace(/\D/g, "").slice(0, n);

export default function ProfileTab() {
  const { user, updateProfile } = useAuth();
  const { toast } = useShop();
  const [f, setF] = useState({ name: user.name, email: user.email, phone: user.phone, address: user.address, city: user.city, pincode: user.pincode });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k, fn = (v) => v) => (e) => { setF({ ...f, [k]: fn(e.target.value) }); setErrors({ ...errors, [k]: undefined }); };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (f.name.trim().length < 2) e.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email address";
    if (!/^[6-9]\d{9}$/.test(f.phone)) e.phone = "Enter a valid 10-digit mobile number";
    if (f.pincode && !/^\d{6}$/.test(f.pincode)) e.pincode = "Pincode must be 6 digits";
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const r = await updateProfile(f);
    setBusy(false);
    if (!r.ok) return setErrors({ [r.field || "name"]: r.error });
    toast("Profile updated");
  };

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl">
      <h2 className="mb-1 text-lg font-bold text-heading">Your details</h2>
      <p className="mb-4 text-sm text-mute">Your address is filled in automatically at checkout.</p>
      <div className="grid gap-x-3 sm:grid-cols-2">
        <Input label="Full name" icon={LuUser} value={f.name} onChange={set("name")} error={errors.name} required />
        <Input label="Mobile number" icon={LuPhone} value={f.phone} onChange={set("phone", (v) => digits(v, 10))} error={errors.phone} inputMode="numeric" required />
      </div>
      <Input label="Email" icon={LuMail} type="email" value={f.email} onChange={set("email")} error={errors.email} required />
      <Textarea label="Delivery address" rows={2} value={f.address} onChange={set("address")} placeholder="House / shop no., street, landmark" />
      <div className="grid gap-x-3 sm:grid-cols-2">
        <Input label="Village / Town" value={f.city} onChange={set("city")} />
        <Input label="Pincode" value={f.pincode} onChange={set("pincode", (v) => digits(v, 6))} error={errors.pincode} inputMode="numeric" />
      </div>
      <Button variant="primary" icon={LuSave} loading={busy}>Save changes</Button>
    </form>
  );
}
