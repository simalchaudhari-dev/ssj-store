export default function PageTitle({ children, action }) {
  return (
    <div className="mb-4 flex min-h-9 flex-wrap items-center justify-end gap-2.5">
      <h1 className="sr-only">{children}</h1>
      {action}
    </div>
  );
}
