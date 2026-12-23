import { AdminIcon } from "@/components/admin/Icons";
import { formatCount } from "@/lib/services/dashboard";
import type {
  AdminPremiumOrder,
  PremiumOrderStatusFilter,
  PremiumOrdersPagination,
} from "@/lib/types/premiumOrders";
import { formatDateTime } from "@/lib/utils/api";
import {
  OrderStatusBadge,
  PaymentMethodLabel,
  formatRupiah,
} from "./PremiumOrderBadges";

interface PremiumOrdersTableProps {
  orders: AdminPremiumOrder[];
  pagination: PremiumOrdersPagination;
  selectedOrderId: string | null;
  searchInput: string;
  statusFilter: PremiumOrderStatusFilter;
  isLoading: boolean;
  errorMessage: string | null;
  hasActiveFilter: boolean;
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (status: PremiumOrderStatusFilter) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onResetFilter: () => void;
  onSelectOrder: (order: AdminPremiumOrder) => void;
}

const FILTER_OPTIONS: { value: PremiumOrderStatusFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

const HEADERS = [
  "Order ID",
  "Username",
  "Paket",
  "Harga",
  "Metode",
  "Status",
  "Tanggal",
  "Aksi",
];

function getVisiblePages(current: number, total: number): number[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const start = Math.max(1, Math.min(current - 2, total - 4));
  return Array.from({ length: 5 }, (_, i) => start + i);
}

export function PremiumOrdersTable({
  orders,
  pagination,
  selectedOrderId,
  searchInput,
  statusFilter,
  isLoading,
  errorMessage,
  hasActiveFilter,
  onSearchChange,
  onStatusFilterChange,
  onPageChange,
  onRetry,
  onResetFilter,
  onSelectOrder,
}: PremiumOrdersTableProps) {
  const { currentPage, lastPage, perPage, total } = pagination;
  const startItem = total === 0 ? 0 : (currentPage - 1) * perPage + 1;
  const endItem = total === 0 ? 0 : Math.min(currentPage * perPage, total);
  const pages = getVisiblePages(currentPage, lastPage);

  return (
    <section
      aria-label="Daftar Pesanan Premium"
      className="admin-card relative flex min-w-0 flex-col p-4 pt-7 sm:p-5 sm:pt-8"
    >
      <h2 className="admin-pill-title absolute left-4 top-0 -translate-y-1/2 -rotate-2 bg-gradient-to-r from-[var(--color-magenta)] to-[var(--color-purple)] px-4 py-1 text-xs sm:left-5 sm:text-sm">
        Daftar Pesanan Premium
      </h2>

      {/* Toolbar: Search + Filter Pills */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex min-h-[42px] flex-1 items-center rounded-full border border-[#8FD3F0]/90 bg-[#F8FBFC] px-3.5 text-[var(--color-muted)] focus-within:border-[var(--color-purple)] focus-within:bg-[var(--color-white)]">
          <AdminIcon name="search" size={16} className="shrink-0" />
          <input
            type="search"
            aria-label="Cari username atau kode order"
            placeholder="Cari username atau kode order..."
            value={searchInput}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-transparent px-2.5 py-2 font-mono text-xs text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none sm:text-sm"
          />
        </label>

        <div
          role="group"
          aria-label="Filter status pesanan"
          className="flex flex-wrap items-center gap-2"
        >
          {FILTER_OPTIONS.map((opt) => {
            const isActive = statusFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onStatusFilterChange(opt.value)}
                className={[
                  "min-h-[38px] rounded-full border px-3.5 py-1.5 font-sans text-xs font-bold whitespace-nowrap transition-colors sm:text-sm",
                  isActive
                    ? "border-[var(--color-purple)] bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] text-[var(--color-white)] shadow-[0_3px_0_rgba(14,74,94,0.22)]"
                    : "border-[var(--color-border-subtle)] bg-[var(--color-white)] text-[var(--color-teal-dark)] hover:border-[var(--color-purple)] hover:bg-purple-50",
                ].join(" ")}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Body / States */}
      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Memuat daftar pesanan premium"
          className="admin-card-dashed overflow-x-auto"
        >
          <table className="w-full min-w-[740px] border-collapse text-left font-mono text-xs sm:text-sm">
            <thead className="bg-[#8FD3F0]/20">
              <tr>
                {HEADERS.map((header) => (
                  <th
                    key={header}
                    className="whitespace-nowrap px-3.5 py-3 font-sans text-xs font-bold text-[var(--color-teal-dark)] sm:text-sm"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-subtle)]">
              {Array.from({ length: 5 }, (_, idx) => (
                <tr key={idx}>
                  <td className="px-3.5 py-3.5">
                    <div className="h-4 w-28 animate-pulse rounded bg-purple-100" />
                  </td>
                  <td className="px-3.5 py-3.5">
                    <div className="h-4 w-24 animate-pulse rounded bg-purple-50" />
                  </td>
                  <td className="px-3.5 py-3.5">
                    <div className="h-4 w-16 animate-pulse rounded bg-purple-100" />
                  </td>
                  <td className="px-3.5 py-3.5">
                    <div className="h-4 w-20 animate-pulse rounded bg-purple-50" />
                  </td>
                  <td className="px-3.5 py-3.5">
                    <div className="h-4 w-16 animate-pulse rounded bg-purple-50" />
                  </td>
                  <td className="px-3.5 py-3.5">
                    <div className="h-6 w-20 animate-pulse rounded-full bg-purple-100" />
                  </td>
                  <td className="px-3.5 py-3.5">
                    <div className="h-4 w-28 animate-pulse rounded bg-purple-50" />
                  </td>
                  <td className="px-3.5 py-3.5">
                    <div className="h-8 w-16 animate-pulse rounded-full bg-purple-100" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="admin-card-dashed flex min-h-[240px] flex-col items-center justify-center px-4 py-10 text-center"
        >
          <p className="font-sans text-lg font-bold text-[var(--color-ink)]">
            Gagal memuat daftar pesanan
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
      ) : orders.length === 0 ? (
        <div className="admin-card-dashed flex min-h-[240px] flex-col items-center justify-center px-4 py-10 text-center">
          <p className="font-sans text-lg font-bold text-[var(--color-teal-dark)]">
            {hasActiveFilter
              ? "Pesanan tidak ditemukan"
              : "Belum ada pesanan Premium"}
          </p>
          <p className="mt-1 max-w-md font-mono text-xs text-[var(--color-muted)] sm:text-sm">
            {hasActiveFilter
              ? "Tidak ada pesanan yang cocok dengan pencarian atau filter status saat ini."
              : "Pesanan Premium dari pengguna Mobile App akan muncul di sini."}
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
      ) : (
        <div className="admin-card-dashed overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left font-mono text-xs sm:text-sm">
            <thead className="bg-[#EDE9FE]/70">
              <tr>
                {HEADERS.map((header) => (
                  <th
                    key={header}
                    scope="col"
                    className="whitespace-nowrap px-3.5 py-3 font-sans text-xs font-bold text-[var(--color-teal-dark)] sm:text-sm"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border-subtle)]">
              {orders.map((order) => {
                const isSelected = selectedOrderId === order.id;
                return (
                  <tr
                    key={order.id}
                    className={`transition-colors ${
                      isSelected ? "bg-[#F3EFFF]" : "hover:bg-[#8FD3F0]/10"
                    }`}
                  >
                    <td className="whitespace-nowrap px-3.5 py-3 font-bold text-[var(--color-teal-dark)]">
                      {order.orderCode}
                    </td>
                    <td className="px-3.5 py-3 font-bold text-[var(--color-ink)]">
                      {order.user?.username ?? "-"}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 font-sans font-bold text-[var(--color-ink)]">
                      {order.planCode}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 font-bold text-[var(--color-ink)]">
                      {formatRupiah(order.amount)}
                    </td>
                    <td className="px-3.5 py-3">
                      <PaymentMethodLabel method={order.paymentMethod} />
                    </td>
                    <td className="px-3.5 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 text-xs text-[var(--color-muted)]">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => onSelectOrder(order)}
                        aria-label={`Lihat detail order ${order.orderCode}`}
                        className="inline-flex min-h-[34px] items-center justify-center rounded-full bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-4 py-1 font-sans text-xs font-bold text-[var(--color-white)] shadow-[0_2px_0_rgba(14,74,94,0.28)] transition-opacity hover:opacity-95"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Inline Pagination */}
      {!isLoading && !errorMessage && total > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs text-[var(--color-muted)] sm:text-sm">
            Menampilkan{" "}
            <span className="font-bold text-[var(--color-ink)]">
              {startItem}-{endItem}
            </span>{" "}
            dari{" "}
            <span className="font-bold text-[var(--color-ink)]">
              {formatCount(total)}
            </span>{" "}
            pesanan
          </p>

          <nav
            aria-label="Pagination daftar pesanan premium"
            className="flex items-center gap-1.5"
          >
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              aria-label="Halaman sebelumnya"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-white)] text-[var(--color-ink)] transition-colors hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <AdminIcon name="chevronLeft" size={15} />
            </button>

            {pages.map((pageNum) => {
              const isCurrent = pageNum === currentPage;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => onPageChange(pageNum)}
                  aria-label={`Halaman ${pageNum}`}
                  aria-current={isCurrent ? "page" : undefined}
                  className={[
                    "flex h-9 min-w-[36px] items-center justify-center rounded-full border px-2 font-sans text-xs font-bold transition-colors sm:text-sm",
                    isCurrent
                      ? "border-[var(--color-purple)] bg-[var(--color-purple)] text-[var(--color-white)]"
                      : "border-[var(--color-border-subtle)] bg-[var(--color-white)] text-[var(--color-ink)] hover:bg-purple-50",
                  ].join(" ")}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              type="button"
              disabled={currentPage >= lastPage}
              onClick={() => onPageChange(currentPage + 1)}
              aria-label="Halaman berikutnya"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-white)] text-[var(--color-ink)] transition-colors hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <AdminIcon name="chevronRight" size={15} />
            </button>
          </nav>
        </div>
      )}
    </section>
  );
}
