import { AdminShell } from "./AdminShell";

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <AdminShell pageTitle={title} subtitle="Selamat datang, Admin! 👋">
      <section className="admin-card p-5 sm:p-6">
        <div className="admin-card-dashed p-5 sm:p-6">
          <h2 className="font-sans text-xl font-bold text-[var(--color-teal-dark)]">
            {title}
          </h2>
          <p className="mt-2 font-mono text-sm text-[var(--color-muted)]">
            Halaman ini dikerjakan di tahap berikutnya.
          </p>
        </div>
      </section>
    </AdminShell>
  );
}
