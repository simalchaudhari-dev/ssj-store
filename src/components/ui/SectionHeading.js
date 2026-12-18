export default function SectionHeading({ eyebrow, title, text, center, light }) {
  return (
    <div className={`mb-8 ${center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      {eyebrow && <div className={`mb-1 text-sm font-bold uppercase tracking-wider ${light ? "text-gold" : "text-brand"}`}>{eyebrow}</div>}
      <h2 className={`text-2xl font-extrabold sm:text-3xl ${light ? "text-white" : "text-heading"}`}>{title}</h2>
      {text && <p className={`mt-2 ${light ? "text-white/80" : "text-mute"}`}>{text}</p>}
    </div>
  );
}
