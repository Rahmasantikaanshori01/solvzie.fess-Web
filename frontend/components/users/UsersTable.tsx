import { AdminIcon } from "@/components/admin/Icons";
import { formatCount } from "@/lib/services/dashboard";
import { formatJoinedDate } from "@/lib/services/users";
import type { AdminUser } from "@/lib/types/users";
import { UserAvatar, UserStatusBadge } from "./UserBadgeAndAvatar";

interface UsersTableProps {
  users: AdminUser[];
  isLoading: boolean;
  errorMessage: string | null;
  hasActiveFilter: boolean;
  onRetry: () => void;
  onResetFilter: () => void;
  onViewDetail: (user: AdminUser) => void;
  onRequestToggleStatus: (user: AdminUser) => void;
}

const HEADERS = [
  "Username",
  "Email",
  "Status",
  "Jumlah NGL",
  "Tanggal Bergabung",
  "Action",
];

export function UsersTable({
  users,
  isLoading,
  errorMessage,
  hasActiveFilter,
  onRetry,
  onResetFilter,
  onViewDetail,
  onRequestToggleStatus,
}: UsersTableProps) {
  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Memuat daftar user"
        className="admin-card-dashed overflow-x-auto"
      >
        <table className="w-full min-w-[740px] border-collapse text-left font-mono text-xs sm:text-sm">
          <thead className="bg-[#8FD3F0]/20">
            <tr>
              {HEADERS.map((header) => (
                <th
                  key={header}
                  className="px-4 py-3.5 font-sans text-xs font-bold uppercase tracking-wide text-[var(--color-teal-dark)] sm:text-sm"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border-subtle)]">
            {Array.from({ length: 5 }, (_, idx) => (
              <tr key={idx}>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 animate-pulse rounded-full bg-purple-100" />
                    <div className="h-4 w-28 animate-pulse rounded bg-purple-100" />
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-40 animate-pulse rounded bg-purple-50" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-6 w-16 animate-pulse rounded-full bg-purple-100" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-10 animate-pulse rounded bg-purple-50" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-32 animate-pulse rounded bg-purple-50" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex gap-2">
                    <div className="h-9 w-9 animate-pulse rounded-lg bg-purple-100" />
                    <div className="h-9 w-9 animate-pulse rounded-lg bg-purple-100" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div
        role="alert"
        className="admin-card-dashed flex min-h-[240px] flex-col items-center justify-center px-4 py-10 text-center"
      >
        <p className="font-sans text-lg font-bold text-[var(--color-ink)]">
          Gagal memuat data user
        </p>
        <p className="mt-1 max-w-md font-mono text-xs text-[var(--color-danger)] sm:text-sm">
          {errorMessage}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-full bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-5 py-2 font-sans text-sm font-bold text-[var(--color-white)] shadow-[0_3px_0_rgba(14,74,94,0.35)] hover:opacity-95"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="admin-card-dashed flex min-h-[240px] flex-col items-center justify-center px-4 py-10 text-center">
        <p className="font-sans text-lg font-bold text-[var(--color-teal-dark)]">
          {hasActiveFilter
            ? "User tidak ditemukan"
            : "Belum ada user terdaftar"}
        </p>
        <p className="mt-1 max-w-md font-mono text-xs text-[var(--color-muted)] sm:text-sm">
          {hasActiveFilter
            ? "Tidak ada user yang cocok dengan pencarian atau filter status saat ini."
            : "Data pengguna akan muncul di sini setelah tersedia dari server."}
        </p>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={onResetFilter}
            className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-full border-2 border-[var(--color-purple)] bg-[var(--color-white)] px-5 py-2 font-sans text-sm font-bold text-[var(--color-purple)] transition-colors hover:bg-purple-50"
          >
            Reset Filter
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="admin-card-dashed overflow-x-auto">
      <table className="w-full min-w-[740px] border-collapse text-left font-mono text-xs sm:text-sm">
        <thead className="bg-[#8FD3F0]/20">
          <tr>
            {HEADERS.map((header) => (
              <th
                key={header}
                scope="col"
                className="whitespace-nowrap px-4 py-3.5 font-sans text-xs font-bold uppercase tracking-wide text-[var(--color-teal-dark)] sm:text-sm"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border-subtle)]">
          {users.map((user) => {
            const isActive = user.status === "active";
            return (
              <tr
                key={user.id}
                className="transition-colors hover:bg-[#8FD3F0]/10"
              >
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      username={user.username}
                      avatarUrl={user.avatarUrl}
                    />
                    <span className="font-bold text-[var(--color-ink)]">
                      {user.username}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-[var(--color-muted)]">
                  {user.email}
                </td>
                <td className="px-4 py-3.5">
                  <UserStatusBadge status={user.status} />
                </td>
                <td className="px-4 py-3.5 font-bold text-[var(--color-teal-dark)]">
                  {formatCount(user.nglCount)}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[var(--color-muted)]">
                  {formatJoinedDate(user.joinedAt)}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewDetail(user)}
                      aria-label={`Lihat detail ${user.username}`}
                      title="Lihat Detail"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-white)] text-[var(--color-purple)] transition-colors hover:bg-purple-50"
                    >
                      <AdminIcon name="eye" size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestToggleStatus(user)}
                      aria-label={
                        isActive
                          ? `Nonaktifkan ${user.username}`
                          : `Aktifkan ${user.username}`
                      }
                      title={isActive ? "Nonaktifkan User" : "Aktifkan User"}
                      className={[
                        "inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors",
                        isActive
                          ? "border-rose-200 bg-rose-50 text-[var(--color-danger)] hover:bg-rose-100"
                          : "border-emerald-200 bg-emerald-50 text-[#047857] hover:bg-emerald-100",
                      ].join(" ")}
                    >
                      <AdminIcon name="power" size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
