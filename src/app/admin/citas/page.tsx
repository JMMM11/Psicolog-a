import { Suspense } from "react";
import { AppointmentsManager } from "@/components/admin/appointments-manager";
import { SkeletonRows } from "@/components/ui";

export const metadata = { title: "Citas" };

export default function CitasPage() {
  return (
    <Suspense fallback={<SkeletonRows rows={6} />}>
      <AppointmentsManager />
    </Suspense>
  );
}
