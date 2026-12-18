"use client";
import { useState } from "react";
import { LuEye, LuEyeOff, LuLock } from "react-icons/lu";
import FormField from "./FormField";
import Input from "./Input";

/** Password field with a show / hide toggle. Takes label / error / hint like Input. */
export default function PasswordInput({ label, error, hint, autoComplete = "current-password", ...props }) {
  const [show, setShow] = useState(false);
  const field = (
    <span className="relative block">
      <Input icon={LuLock} type={show ? "text" : "password"} invalid={!!error} className="pr-10" autoComplete={autoComplete} {...props} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show}
        className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-lg text-mute hover:text-heading">
        {show ? <LuEyeOff /> : <LuEye />}
      </button>
    </span>
  );
  return label || error || hint ? <FormField label={label} error={error} hint={hint} required={props.required}>{field}</FormField> : field;
}
