import Card from "./Card";

export default function StepCard({ step, title, children }) {
  return (
    <Card as="section" className="mb-5">
      <h2 className="mb-4 flex items-center gap-3 text-lg font-bold text-heading">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-sm text-white">{step}</span>{title}
      </h2>
      {children}
    </Card>
  );
}
