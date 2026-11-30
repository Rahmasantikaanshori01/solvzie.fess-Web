import { AdminShell } from "@/components/admin/AdminShell";
import { DashboardView } from "@/components/dashboard/DashboardView";

export default function DashboardPage() {
  return (
    <AdminShell
      pageTitle="Dashboard"
      subtitle="Selamat datang, Admin! 👋"
    >
      <DashboardView />
    </AdminShell>
  );
}
