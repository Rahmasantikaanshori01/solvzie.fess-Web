"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { NglsTable } from "@/components/ngl/NglsTable";
import { NglDetailModal } from "@/components/ngl/NglDetailModal";
import { NglStatusConfirmModal } from "@/components/ngl/NglStatusConfirmModal";
import { getAdminNgls } from "@/lib/services/ngls";
import type {
  AdminNgl,
  NglStatusFilter,
  NglTypeFilter,
  NglsPagination,
} from "@/lib/types/ngls";

const PER_PAGE = 10;

export function NglsView() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<NglStatusFilter>("all");
  const [typeFilter, setTypeFilter] = useState<NglTypeFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [ngls, setNgls] = useState<AdminNgl[]>([]);
  const [pagination, setPagination] = useState<NglsPagination>({
    currentPage: 1,
    lastPage: 1,
    perPage: PER_PAGE,
    total: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [detailNglId, setDetailNglId] = useState<string | null>(null);
  const [statusTargetNgl, setStatusTargetNgl] = useState<AdminNgl | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchNgls = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const result = await getAdminNgls({
          search: debouncedSearch,
          status: statusFilter,
          type: typeFilter,
          page,
          perPage: PER_PAGE,
          signal: controller.signal,
        });
        setNgls(result.items);
        setPagination(result.pagination);
      } catch (err) {
        if (controller.signal.aborted) return;
        setErrorMessage(
          err instanceof Error ? err.message : "Gagal memuat data NGL.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void fetchNgls();
    return () => controller.abort();
  }, [debouncedSearch, statusFilter, typeFilter, page, reloadKey]);

  const handleStatusFilterChange = (nextStatus: NglStatusFilter) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleTypeFilterChange = (nextType: NglTypeFilter) => {
    setTypeFilter(nextType);
    setPage(1);
  };

  const handleResetFilter = useCallback(() => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("all");
    setTypeFilter("all");
    setPage(1);
  }, []);

  const handleStatusUpdated = useCallback((updatedNgl: AdminNgl) => {
    setStatusTargetNgl(null);
    setNgls((prev) =>
      prev.map((item) => (item.id === updatedNgl.id ? updatedNgl : item)),
    );
    setReloadKey((k) => k + 1);
  }, []);

  const hasActiveFilter =
    debouncedSearch.length > 0 ||
    statusFilter !== "all" ||
    typeFilter !== "all";

  return (
    <div>
      <section aria-label="Daftar NGL" className="admin-card p-4 sm:p-5">
        {/* Toolbar: Search + Status Filter + Type Filter */}
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex min-h-[44px] flex-1 items-center rounded-xl border border-[#8FD3F0]/80 bg-[#8FD3F0]/10 px-3.5 text-[var(--color-muted)] focus-within:border-[var(--color-purple)] focus-within:bg-[var(--color-white)]">
            <AdminIcon name="search" size={18} className="shrink-0" />
            <input
              type="search"
              aria-label="Cari nama NGL atau username pemilik"
              placeholder="Cari nama NGL atau pemilik..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-transparent px-3 py-2 font-mono text-xs text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none sm:text-sm"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:flex">
            <div className="relative inline-flex items-center md:w-44">
              <select
                aria-label="Filter tipe NGL"
                value={typeFilter}
                onChange={(e) =>
                  handleTypeFilterChange(e.target.value as NglTypeFilter)
                }
                className="min-h-[44px] w-full appearance-none rounded-xl border border-[#8FD3F0]/80 bg-[#8FD3F0]/10 py-2 pl-3.5 pr-9 font-mono text-xs font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-purple)] focus:border-[var(--color-purple)] focus:bg-[var(--color-white)] sm:text-sm"
              >
                <option value="all">Semua Tipe</option>
                <option value="songfess">Songfess</option>
                <option value="menfess">Menfess</option>
              </select>
              <AdminIcon
                name="chevronDown"
                size={15}
                className="pointer-events-none absolute right-3.5 text-[var(--color-muted)]"
              />
            </div>

            <div className="relative inline-flex items-center md:w-44">
              <select
                aria-label="Filter status NGL"
                value={statusFilter}
                onChange={(e) =>
                  handleStatusFilterChange(e.target.value as NglStatusFilter)
                }
                className="min-h-[44px] w-full appearance-none rounded-xl border border-[#8FD3F0]/80 bg-[#8FD3F0]/10 py-2 pl-3.5 pr-9 font-mono text-xs font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-purple)] focus:border-[var(--color-purple)] focus:bg-[var(--color-white)] sm:text-sm"
              >
                <option value="all">Semua Status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
              <AdminIcon
                name="chevronDown"
                size={15}
                className="pointer-events-none absolute right-3.5 text-[var(--color-muted)]"
              />
            </div>
          </div>
        </div>

        {/* NGL Table */}
        <NglsTable
          ngls={ngls}
          isLoading={isLoading}
          errorMessage={errorMessage}
          hasActiveFilter={hasActiveFilter}
          onRetry={() => setReloadKey((k) => k + 1)}
          onResetFilter={handleResetFilter}
          onViewDetail={(ngl) => setDetailNglId(ngl.id)}
          onRequestToggleStatus={(ngl) => setStatusTargetNgl(ngl)}
        />
      </section>

      {/* Pagination */}
      {!isLoading && !errorMessage && ngls.length > 0 && (
        <AdminPagination
          pagination={pagination}
          itemLabel="NGL"
          onPageChange={setPage}
          disabled={isLoading}
        />
      )}

      {/* Modals */}
      {detailNglId && (
        <NglDetailModal
          key={detailNglId}
          nglId={detailNglId}
          onClose={() => setDetailNglId(null)}
        />
      )}
      {statusTargetNgl && (
        <NglStatusConfirmModal
          key={statusTargetNgl.id}
          ngl={statusTargetNgl}
          onCancel={() => setStatusTargetNgl(null)}
          onSuccess={handleStatusUpdated}
        />
      )}
    </div>
  );
}
