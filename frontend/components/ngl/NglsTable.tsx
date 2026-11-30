import { AdminIcon } from "@/components/admin/Icons";
import { formatCount } from "@/lib/services/dashboard";
import { formatDateTime } from "@/lib/utils/api";
import type { AdminNgl } from "@/lib/types/ngls";
import { NglStatusBadge, NglTypeBadge } from "./NglBadges";

interface NglsTableProps {
  ngls: AdminNgl[];
  isLoading: boolean;
  errorMessage: string | null;
  hasActiveFilter: boolean;
  onRetry: () => void;
  onResetFilter: () => void;
  onViewDetail: (ngl: AdminNgl) => void;
  onRequestToggleStatus: (ngl: AdminNgl) => void;
}

const HEADERS = [
  "Nama / Judul NGL",
  "Pemilik",
  "Tipe NGL",
  "Status",
  "Jumlah Pesan",
  "Tanggal Dibuat",
  "Action",
];

export function NglsTable({
  ngls,
  isLoading,
  errorMessage,
  hasActiveFilter,
  onRetry,
  onResetFilter,
  onViewDetail,
  onRequestToggleStatus,
}: NglsTableProps) {
  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Memuat daftar NGL"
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
                  <div className="h-4 w-36 animate-pulse rounded bg-purple-100" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-24 animate-pulse rounded bg-purple-50" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-6 w-20 animate-pulse rounded-full bg-purple-100" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-6 w-16 animate-pulse rounded-full bg-purple-100" />
                </td>
                <td className="px-4 py-3.5">
                  <div className="h-4 w-12 animate-pulse rounded bg-purple-50" />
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
          Gagal memuat data NGL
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

  if (ngls.length === 0) {
    return (
      <div className="admin-card-dashed flex min-h-[240px] flex-col items-center justify-center px-4 py-10 text-center">
        <p className="font-sans text-lg font-bold text-[var(--color-teal-dark)]">
          {hasActiveFilter ? "NGL tidak ditemukan" : "Belum ada NGL dibuat"}
        </p>
        <p className="mt-1 max-w-md font-mono text-xs text-[var(--color-muted)] sm:text-sm">
          {hasActiveFilter
            ? "Tidak ada NGL yang cocok dengan pencarian atau filter saat ini."
            : "Data NGL akan muncul di sini setelah tersedia dari server."}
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
          {ngls.map((ngl) => {
            const isActive = ngl.status === "active";
            return (
              <tr
                key={ngl.id}
                className="transition-colors hover:bg-[#8FD3F0]/10"
              >
                <td className="max-w-[240px] px-4 py-3.5">
                  <span className="block truncate font-bold text-[var(--color-ink)]">
                    {ngl.title}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-[var(--color-muted)]">
                  @{ngl.ownerUsername}
                </td>
                <td className="px-4 py-3.5">
                  <NglTypeBadge type={ngl.type} />
                </td>
                <td className="px-4 py-3.5">
                  <NglStatusBadge status={ngl.status} />
                </td>
                <td className="px-4 py-3.5 font-bold text-[var(--color-teal-dark)]">
                  {formatCount(ngl.messagesCount)}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-[var(--color-muted)]">
                  {formatDateTime(ngl.createdAt)}
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onViewDetail(ngl)}
                      aria-label={`Lihat detail ${ngl.title}`}
                      title="Lihat Detail"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-white)] text-[var(--color-purple)] transition-colors hover:bg-purple-50"
                    >
                      <AdminIcon name="eye" size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestToggleStatus(ngl)}
                      aria-label={
                        isActive
                          ? `Nonaktifkan ${ngl.title}`
                          : `Aktifkan ${ngl.title}`
                      }
                      title={isActive ? "Nonaktifkan NGL" : "Aktifkan NGL"}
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
