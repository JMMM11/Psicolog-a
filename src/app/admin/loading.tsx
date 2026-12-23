import { Skeleton, SkeletonRows } from "@/components/ui";

export default function Loading() {
  return (
    <div role="status" aria-label="Cargando">
      <Skeleton className="mb-8 h-9 w-64" />
      <SkeletonRows rows={4} />
    </div>
  );
}
