const LEVELS = [
  { label: "Too short", bar: "bg-danger", text: "text-danger" },
  { label: "Weak", bar: "bg-danger", text: "text-danger" },
  { label: "Fair", bar: "bg-warn", text: "text-warn" },
  { label: "Good", bar: "bg-success", text: "text-success" },
  { label: "Strong", bar: "bg-success", text: "text-success" },
];

/** The rule a password must meet to be accepted: 8+ characters with at least one letter and one number. */
export const isAcceptablePassword = (pw) => pw.length >= 8 && /[A-Za-z]/.test(pw) && /\d/.test(pw);
export const PASSWORD_RULE = "Use at least 8 characters with letters and numbers";

/** 0-4, only for the strength bar (acceptable passwords score at least 2) */
export function passwordScore(pw) {
  if (pw.length < 8) return 0;
  if (!isAcceptablePassword(pw)) return 1;
  let s = 2;
  if ((/[A-Z]/.test(pw) && /[a-z]/.test(pw)) || /[^A-Za-z0-9]/.test(pw)) s++;
  if (pw.length >= 12) s++;
  return Math.min(4, s);
}

export default function PasswordStrength({ password }) {
  if (!password) return null;
  const s = passwordScore(password), lv = LEVELS[s];
  return (
    <div className="-mt-1 mb-3" aria-live="polite">
      <div className="flex gap-1">{[1, 2, 3, 4].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= s ? lv.bar : "bg-surface-3"}`} />)}</div>
      <p className={`mt-1 text-xs font-semibold ${lv.text}`}>{lv.label}{s < 2 && <span className="font-normal text-mute"> · {PASSWORD_RULE.toLowerCase()}</span>}</p>
    </div>
  );
}
