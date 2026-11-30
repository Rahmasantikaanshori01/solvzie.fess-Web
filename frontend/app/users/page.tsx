import { AdminShell } from "@/components/admin/AdminShell";
import { UsersView } from "@/components/users/UsersView";

export default function UsersPage() {
  return (
    <AdminShell
      pageTitle="Users"
      subtitle="Kelola pengguna aplikasi Solvzie.fess"
    >
      <UsersView />
    </AdminShell>
  );
}
