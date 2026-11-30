import { AdminShell } from "@/components/admin/AdminShell";
import { ActivityLogsView } from "@/components/activity-log/ActivityLogsView";

export default function ActivityLogPage() {
  return (
    <AdminShell
      pageTitle="Activity Log"
      subtitle="Riwayat aktivitas pengguna dan sistem"
    >
      <ActivityLogsView />
    </AdminShell>
  );
}
