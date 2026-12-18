/* Shared look for text-like controls (Input, Select, Textarea). */
const SIZES = { sm: "px-2.5 py-1.5 text-sm", md: "px-3 py-2 text-sm" };

export const controlClass = ({ invalid, size = "md" } = {}) =>
  `block w-full rounded-lg border bg-surface font-normal text-ink outline-none transition placeholder:text-slate-400 focus:ring-2 disabled:cursor-not-allowed disabled:bg-surface-3 ${SIZES[size]} ${
    invalid ? "border-red-500 focus:border-red-500 focus:ring-red-200" : "border-line focus:border-brand focus:ring-brand/20"
  }`;
