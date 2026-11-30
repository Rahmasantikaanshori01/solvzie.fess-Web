import { AdminShell } from "@/components/admin/AdminShell";
import { MessagesView } from "@/components/messages/MessagesView";

export default function MessagesPage() {
  return (
    <AdminShell
      pageTitle="Messages"
      subtitle="Kelola pesan yang masuk"
    >
      <MessagesView />
    </AdminShell>
  );
}
