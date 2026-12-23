import { AdminShell } from "@/components/admin/AdminShell";
import { PremiumOrdersView } from "@/components/premium-orders/PremiumOrdersView";

export default function PremiumOrdersPage() {
  return (
    <AdminShell
      pageTitle="Premium Orders"
      subtitle="Kelola pesanan membership Premium pengguna"
    >
      <PremiumOrdersView />
    </AdminShell>
  );
}
