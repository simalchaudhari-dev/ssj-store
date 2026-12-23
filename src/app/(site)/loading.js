import Loader from "@/components/ui/Loader";

/* Shown by Next.js while a store page is loading. */
export default function Loading() {
  return <Loader block label="Loading…" className="min-h-[50vh]" />;
}
