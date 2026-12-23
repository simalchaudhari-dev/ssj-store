const SIZES = { xs: "h-4 w-4 border-2", sm: "h-5 w-5 border-2", md: "h-8 w-8 border-[3px]", lg: "h-12 w-12 border-4" };

/**
 * The one loading indicator used everywhere.
 *   <Loader />                              small spinner, e.g. inside a button or next to text
 *   <Loader block label="Loading…" />       centred in its area (a page section, a table)
 *   <Loader fullPage label="..." />         fills the whole screen (checking login, first load)
 * size: xs | sm | md | lg.  tone: "brand" (teal ring) or "current" (uses the text colour, for coloured buttons).
 */
export default function Loader({ size = "md", tone = "brand", label = "Loading", showLabel = true, block = false, fullPage = false, className = "" }) {
  const ring = tone === "current" ? "border-current/30 border-t-current" : "border-brand/20 border-t-brand";
  const spinner = <span aria-hidden="true" className={`inline-block shrink-0 animate-spin rounded-full ${SIZES[size]} ${ring}`} />;

  if (!block && !fullPage) {
    return <span role="status" aria-label={label} className={`inline-flex items-center ${className}`}>{spinner}<span className="sr-only">{label}</span></span>;
  }
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 text-mute ${fullPage ? "min-h-screen bg-page" : "py-16"} ${className}`}
    >
      {spinner}
      {showLabel ? <span className="text-sm font-medium">{label}</span> : <span className="sr-only">{label}</span>}
    </div>
  );
}
