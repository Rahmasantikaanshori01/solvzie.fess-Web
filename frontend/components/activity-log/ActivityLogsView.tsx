"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { ActivityLogsTable } from "@/components/activity-log/ActivityLogsTable";
import { getAdminActivityLogs } from "@/lib/services/activityLogs";
import type {
  ActivityLogsPagination,
  AdminActivityLog,
} from "@/lib/types/activityLogs";

const PER_PAGE = 10;

export function ActivityLogsView() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [logs, setLogs] = useState<AdminActivityLog[]>([]);
  const [pagination, setPagination] = useState<ActivityLogsPagination>({
    currentPage: 1,
    lastPage: 1,
    perPage: PER_PAGE,
    total: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchLogs = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const result = await getAdminActivityLogs({
          search: debouncedSearch,
          page,
          perPage: PER_PAGE,
          signal: controller.signal,
        });
        setLogs(result.items);
        setPagination(result.pagination);
      } catch (err) {
        if (controller.signal.aborted) return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Gagal memuat data Activity Log.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void fetchLogs();
    return () => controller.abort();
  }, [debouncedSearch, page, reloadKey]);

  const handleResetSearch = useCallback(() => {
    setSearchInput("");
    setDebouncedSearch("");
    setPage(1);
  }, []);

  return (
    <div>
      <section aria-label="Riwayat Aktivitas" className="admin-card p-4 sm:p-5">
        {/* Toolbar: Search */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex min-h-[44px] flex-1 items-center rounded-xl border border-[#8FD3F0]/80 bg-[#8FD3F0]/10 px-3.5 text-[var(--color-muted)] focus-within:border-[var(--color-purple)] focus-within:bg-[var(--color-white)]">
            <AdminIcon name="search" size={18} className="shrink-0" />
            <input
              type="search"
              aria-label="Cari aktivitas, pengguna, atau deskripsi"
              placeholder="Cari aktivitas..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-transparent px-3 py-2 font-mono text-xs text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none sm:text-sm"
            />
          </label>
        </div>

        {/* Activity Logs Table */}
        <ActivityLogsTable
          logs={logs}
          currentPage={pagination.currentPage}
          perPage={pagination.perPage}
          isLoading={isLoading}
          errorMessage={errorMessage}
          hasActiveSearch={debouncedSearch.length > 0}
          onRetry={() => setReloadKey((k) => k + 1)}
          onResetSearch={handleResetSearch}
        />
      </section>

      {/* Pagination */}
      {!isLoading && !errorMessage && logs.length > 0 && (
        <AdminPagination
          pagination={pagination}
          itemLabel="aktivitas"
          onPageChange={setPage}
          disabled={isLoading}
        />
      )}
    </div>
  );
}
