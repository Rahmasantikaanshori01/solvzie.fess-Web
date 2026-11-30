import { AdminIcon } from "@/components/admin/Icons";
import { formatDateTime } from "@/lib/utils/api";
import type { AdminMessage } from "@/lib/types/messages";
import { MessageReportBadge } from "./MessageReportBadge";

interface MessagesTableProps {
  messages: AdminMessage[];
  isLoading: boolean;
  errorMessage: string | null;
  hasActiveFilter: boolean;
  onRetry: () => void;
  onResetFilter: () => void;
  onViewDetail: (message: AdminMessage) => void;
}

const HEADERS = [
  "Isi Pesan",
  "NGL Tujuan",
  "Pemilik NGL",
  "Waktu Diterima",
  "Status Laporan",
  "Action",
];

export function MessagesTable({
  messages,
  isLoading,
  errorMessage,
  hasActiveFilter,
  onRetry,
  onResetFilter,
  onViewDetail,
}: MessagesTableProps) {
  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Memuat daftar message"
        className="admin-card-dashed overflow-x-auto"
      >
        <table className="w-full min-w-[820px] border-collapse text-left font-mono text-xs sm:text-sm">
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
                  <div className="h-4 w-52 animate-pulse rounded bg-purple-100" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-32 animate-pulse rounded bg-purple-50" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-24 animate-pulse rounded bg-purple-50" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-32 animate-pulse rounded bg-purple-50" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-6 w-20 animate-pulse rounded-full bg-purple-100" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-9 w-9 animate-pulse rounded-lg bg-purple-100" />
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
          Gagal memuat data Message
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

  if (messages.length === 0) {
    return (
      <div className="admin-card-dashed flex min-h-[240px] flex-col items-center justify-center px-4 py-10 text-center">
        <p className="font-sans text-lg font-bold text-[var(--color-teal-dark)]">
          {hasActiveFilter
            ? "Pesan tidak ditemukan"
            : "Belum ada pesan masuk"}
        </p>
        <p className="mt-1 max-w-md font-mono text-xs text-[var(--color-muted)] sm:text-sm">
          {hasActiveFilter
            ? "Tidak ada pesan yang cocok dengan pencarian atau filter saat ini."
            : "Pesan anonim yang masuk ke NGL pengguna akan muncul di sini."}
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
      <table className="w-full min-w-[820px] border-collapse text-left font-mono text-xs sm:text-sm">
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
          {messages.map((message) => (
            <tr
              key={message.id}
              className={[
                "transition-colors hover:bg-[#8FD3F0]/10",
                message.report.isReported ? "bg-amber-50/40" : "",
              ].join(" ")}
            >
              <td className="max-w-[280px] px-4 py-3.5">
                <p className="line-clamp-2 font-mono text-xs text-[var(--color-ink)] sm:text-sm">
                  {message.content}
                </p>
                {message.report.isReported && message.report.latestReason && (
                  <p className="mt-1 truncate font-mono text-[11px] text-[var(--color-danger)]">
                    Alasan: {message.report.latestReason}
                  </p>
                )}
              </td>
              <td className="max-w-[180px] px-4 py-3.5">
                <span className="block truncate font-bold text-[var(--color-teal-dark)]">
                  {message.nglTitle}
                </span>
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-[var(--color-muted)]">
                @{message.ownerUsername}
              </td>
              <td className="whitespace-nowrap px-4 py-3.5 text-[var(--color-muted)]">
                {formatDateTime(message.receivedAt)}
              </td>
              <td className="px-4 py-3.5">
                <MessageReportBadge report={message.report} />
              </td>
              <td className="px-4 py-3.5">
                <button
                  type="button"
                  onClick={() => onViewDetail(message)}
                  aria-label={`Lihat detail pesan dari NGL ${message.nglTitle}`}
                  title="Lihat Detail Pesan"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-white)] text-[var(--color-purple)] transition-colors hover:bg-purple-50"
                >
                  <AdminIcon name="eye" size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
