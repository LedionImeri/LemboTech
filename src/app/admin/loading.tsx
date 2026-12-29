import { Skeleton } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <div role="status">
      <span className="sr-only">Duke u ngarkuar…</span>
      <Skeleton className="h-11 w-72 max-w-full bg-line" />
      <Skeleton className="mt-8 h-64 bg-line" />
    </div>
  );
}
