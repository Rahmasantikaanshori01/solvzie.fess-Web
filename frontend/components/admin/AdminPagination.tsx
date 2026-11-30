import { AdminIcon } from "@/components/admin/Icons";
import { formatCount } from "@/lib/services/dashboard";

export interface PaginationMeta {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
}

interface AdminPaginationProps {
  pagination: PaginationMeta;
  itemLabel: string;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

function getVisiblePages(current: number, total: number): number[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const start = Math.max(1, Math.min(current - 2, total - 4));
  return Array.from({ length: 5 }, (_, i) => start + i);
}

export function AdminPagination({
  pagination,
  itemLabel,
  onPageChange,
  disabled = false,
}: AdminPaginationProps) {
  const { currentPage, lastPage, total } = pagination;
  const pages = getVisiblePages(currentPage, lastPage);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="font-mono text-xs text-[var(--color-white)]/90 sm:text-sm">
        Halaman <span className="font-bold">{currentPage}</span> dari{" "}
        <span className="font-bold">{lastPage}</span> ({formatCount(total)}{" "}
        {itemLabel})
      </p>

      <nav
        aria-label={`Pagination daftar ${itemLabel}`}
        className="flex items-center gap-2"
      >
        <button
          type="button"
          disabled={disabled || currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Halaman sebelumnya"
          className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--color-white)] bg-[var(--color-white)] text-[var(--color-ink)] shadow-[0_3px_0_rgba(14,74,94,0.28)] transition-colors hover:bg-[#8FD3F0] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <AdminIcon name="chevronLeft" size={16} />
        </button>

        {pages.map((pageNum) => {
          const isCurrent = pageNum === currentPage;
          return (
            <button
              key={pageNum}
              type="button"
              disabled={disabled}
              onClick={() => onPageChange(pageNum)}
              aria-label={`Halaman ${pageNum}`}
              aria-current={isCurrent ? "page" : undefined}
              className={[
                "flex h-10 min-w-[40px] items-center justify-center rounded-full border-2 border-[var(--color-white)] px-2 font-sans text-sm font-bold shadow-[0_3px_0_rgba(14,74,94,0.28)] transition-colors",
                isCurrent
                  ? "bg-[var(--color-purple)] text-[var(--color-white)]"
                  : "bg-[var(--color-white)] text-[var(--color-ink)] hover:bg-[#8FD3F0]",
              ].join(" ")}
            >
              {pageNum}
            </button>
          );
        })}

        <button
          type="button"
          disabled={disabled || currentPage >= lastPage}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Halaman berikutnya"
          className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--color-white)] bg-[var(--color-white)] text-[var(--color-ink)] shadow-[0_3px_0_rgba(14,74,94,0.28)] transition-colors hover:bg-[#8FD3F0] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <AdminIcon name="chevronRight" size={16} />
        </button>
      </nav>
    </div>
  );
}
