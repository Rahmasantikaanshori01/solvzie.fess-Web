import { formatDateTime } from "@/lib/utils/api";
import type { AdminActivityLog } from "@/lib/types/activityLogs";

interface ActivityLogsTableProps {
  logs: AdminActivityLog[];
  currentPage: number;
  perPage: number;
  isLoading: boolean;
  errorMessage: string | null;
  hasActiveSearch: boolean;
  onRetry: () => void;
  onResetSearch: () => void;
}

const HEADERS = ["No", "Aktivitas", "Pengguna", "Waktu", "IP Address"];

export function ActivityLogsTable({
  logs,
  currentPage,
  perPage,
  isLoading,
  errorMessage,
  hasActiveSearch,
  onRetry,
  onResetSearch,
}: ActivityLogsTableProps) {
  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Memuat daftar Activity Log"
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
                  <div className="h-4 w-6 animate-pulse rounded bg-purple-50" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-44 animate-pulse rounded bg-purple-100" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-28 animate-pulse rounded bg-purple-50" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-32 animate-pulse rounded bg-purple-50" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-24 animate-pulse rounded bg-purple-50" />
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
          Gagal memuat data Activity Log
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

  if (logs.length === 0) {
    return (
      <div className="admin-card-dashed flex min-h-[240px] flex-col items-center justify-center px-4 py-10 text-center">
        <p className="font-sans text-lg font-bold text-[var(--color-teal-dark)]">
          {hasActiveSearch
            ? "Aktivitas tidak ditemukan"
            : "Belum ada riwayat aktivitas"}
        </p>
        <p className="mt-1 max-w-md font-mono text-xs text-[var(--color-muted)] sm:text-sm">
          {hasActiveSearch
            ? "Tidak ada riwayat aktivitas yang cocok dengan kata kunci pencarian Anda."
            : "Riwayat aktivitas pengguna dan sistem akan muncul di sini setelah tersedia dari server."}
        </p>
        {hasActiveSearch && (
          <button
            type="button"
            onClick={onResetSearch}
            className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-full border-2 border-[var(--color-purple)] bg-[var(--color-white)] px-5 py-2 font-sans text-sm font-bold text-[var(--color-purple)] transition-colors hover:bg-purple-50"
          >
            Reset Pencarian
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
            {HEADERS.map((header, index) => (
              <th
                key={header}
                scope="col"
                className={[
                  "whitespace-nowrap px-4 py-3.5 font-sans text-xs font-bold uppercase tracking-wide text-[var(--color-teal-dark)] sm:text-sm",
                  index === 0 ? "w-16" : "",
                ].join(" ")}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border-subtle)]">
          {logs.map((log, index) => {
            const rowNumber = (currentPage - 1) * perPage + index + 1;
            return (
              <tr
                key={log.id || `${log.occurredAt}-${rowNumber}`}
                className="transition-colors hover:bg-[#8FD3F0]/10"
              >
                <td className="px-4 py-3.5 font-bold text-[var(--color-muted)]">
                  {rowNumber}
                </td>
                <td className="max-w-[300px] px-4 py-3.5">
                  <p className="font-bold text-[var(--color-ink)]">
                    {log.activity}
                  </p>
                  {log.description && (
                    <p className="mt-0.5 line-clamp-2 font-mono text-xs text-[var(--color-muted)]">
                      {log.description}
                    </p>
                  )}
                  {log.target && (
                    <p className="mt-0.5 font-mono text-[11px] text-[var(--color-purple)]">
                      Objek: {log.target}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <span className="font-bold text-[var(--color-teal-dark)]">
                    {log.actorUsername}
                  </span>
                  {log.actorRole && (
                    <span className="ml-2 inline-flex items-center rounded-full bg-purple-100 px-2 py-0.5 font-sans text-[11px] font-semibold text-[var(--color-purple)]">
                      {log.actorRole}
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[var(--color-muted)]">
                  {formatDateTime(log.occurredAt)}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[var(--color-muted)]">
                  {log.ipAddress ?? "-"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
