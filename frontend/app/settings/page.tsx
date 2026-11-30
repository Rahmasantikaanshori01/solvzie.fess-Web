import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsView } from "@/components/settings/SettingsView";

export default function SettingsPage() {
  return (
    <AdminShell
      pageTitle="Settings"
      subtitle="Pengaturan aplikasi"
    >
      <SettingsView />
    </AdminShell>
  );
}
