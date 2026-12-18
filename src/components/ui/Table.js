import Card from "./Card";

/* Card-wrapped table. head: array of column titles. */
export default function Table({ head, children, className = "" }) {
  return (
    <Card radius="xl" padding="none" className={`mb-5 overflow-auto ${className}`}>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>{head.map((h, i) => <th key={i} className="bg-surface-2 px-3 py-2.5 text-left text-xs uppercase text-mute">{h}</th>)}</tr>
        </thead>
        <tbody className="[&_td]:border-b [&_td]:border-line [&_td]:px-3 [&_td]:py-2.5 [&_td]:align-middle [&_tr]:break-inside-avoid">{children}</tbody>
      </table>
    </Card>
  );
}
