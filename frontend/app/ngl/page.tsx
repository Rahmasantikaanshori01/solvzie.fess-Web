import { AdminShell } from "@/components/admin/AdminShell";
import { NglsView } from "@/components/ngl/NglsView";

export default function NglPage() {
  return (
    <AdminShell
      pageTitle="NGL Management"
      subtitle="Kelola NGL yang tersedia di aplikasi"
    >
      <NglsView />
    </AdminShell>
  );
}
