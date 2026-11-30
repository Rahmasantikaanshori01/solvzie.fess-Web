"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { MessagesTable } from "@/components/messages/MessagesTable";
import { MessageDetailModal } from "@/components/messages/MessageDetailModal";
import { getAdminMessages } from "@/lib/services/messages";
import { getAdminNgls } from "@/lib/services/ngls";
import type {
  AdminMessage,
  MessageReportFilter,
  MessagesPagination,
} from "@/lib/types/messages";
import type { AdminNgl } from "@/lib/types/ngls";

const PER_PAGE = 10;

export function MessagesView() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [nglFilter, setNglFilter] = useState<string>("all");
  const [reportFilter, setReportFilter] =
    useState<MessageReportFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [nglOptions, setNglOptions] = useState<AdminNgl[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [pagination, setPagination] = useState<MessagesPagination>({
    currentPage: 1,
    lastPage: 1,
    perPage: PER_PAGE,
    total: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [detailMessageId, setDetailMessageId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load NGL options for the NGL filter dropdown; fail silently if backend is unavailable
  useEffect(() => {
    const controller = new AbortController();
    const loadNglOptions = async () => {
      try {
        const result = await getAdminNgls({
          page: 1,
          perPage: 50,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setNglOptions(result.items);
        }
      } catch {
        // Keep default "Semua NGL" option when NGL list cannot be loaded
      }
    };
    void loadNglOptions();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchMessages = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const result = await getAdminMessages({
          search: debouncedSearch,
          nglId: nglFilter,
          reportFilter,
          page,
          perPage: PER_PAGE,
          signal: controller.signal,
        });
        setMessages(result.items);
        setPagination(result.pagination);
      } catch (err) {
        if (controller.signal.aborted) return;
        setErrorMessage(
          err instanceof Error ? err.message : "Gagal memuat data Message.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void fetchMessages();
    return () => controller.abort();
  }, [debouncedSearch, nglFilter, reportFilter, page, reloadKey]);

  const handleNglFilterChange = (nextNglId: string) => {
    setNglFilter(nextNglId);
    setPage(1);
  };

  const handleReportFilterChange = (nextReport: MessageReportFilter) => {
    setReportFilter(nextReport);
    setPage(1);
  };

  const handleResetFilter = useCallback(() => {
    setSearchInput("");
    setDebouncedSearch("");
    setNglFilter("all");
    setReportFilter("all");
    setPage(1);
  }, []);

  const hasActiveFilter =
    debouncedSearch.length > 0 ||
    nglFilter !== "all" ||
    reportFilter !== "all";

  return (
    <div>
      <section aria-label="Daftar Pesan Masuk" className="admin-card p-4 sm:p-5">
        {/* Toolbar: Search + NGL Filter + Report Status Filter */}
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative flex min-h-[44px] flex-1 items-center rounded-xl border border-[#8FD3F0]/80 bg-[#8FD3F0]/10 px-3.5 text-[var(--color-muted)] focus-within:border-[var(--color-purple)] focus-within:bg-[var(--color-white)]">
            <AdminIcon name="search" size={18} className="shrink-0" />
            <input
              type="search"
              aria-label="Cari isi pesan, nama NGL, atau pemilik"
              placeholder="Cari isi pesan, nama NGL, atau pemilik..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-transparent px-3 py-2 font-mono text-xs text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none sm:text-sm"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex">
            <div className="relative inline-flex items-center lg:w-48">
              <select
                aria-label="Filter berdasarkan NGL"
                value={nglFilter}
                onChange={(e) => handleNglFilterChange(e.target.value)}
                className="min-h-[44px] w-full appearance-none rounded-xl border border-[#8FD3F0]/80 bg-[#8FD3F0]/10 py-2 pl-3.5 pr-9 font-mono text-xs font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-purple)] focus:border-[var(--color-purple)] focus:bg-[var(--color-white)] sm:text-sm"
              >
                <option value="all">Semua NGL</option>
                {nglOptions.map((ngl) => (
                  <option key={ngl.id} value={ngl.id}>
                    {ngl.title} (@{ngl.ownerUsername})
                  </option>
                ))}
              </select>
              <AdminIcon
                name="chevronDown"
                size={15}
                className="pointer-events-none absolute right-3.5 text-[var(--color-muted)]"
              />
            </div>

            <div className="relative inline-flex items-center lg:w-48">
              <select
                aria-label="Filter status laporan"
                value={reportFilter}
                onChange={(e) =>
                  handleReportFilterChange(
                    e.target.value as MessageReportFilter,
                  )
                }
                className="min-h-[44px] w-full appearance-none rounded-xl border border-[#8FD3F0]/80 bg-[#8FD3F0]/10 py-2 pl-3.5 pr-9 font-mono text-xs font-bold text-[var(--color-ink)] transition-colors hover:border-[var(--color-purple)] focus:border-[var(--color-purple)] focus:bg-[var(--color-white)] sm:text-sm"
              >
                <option value="all">Semua Laporan</option>
                <option value="reported">Dilaporkan</option>
                <option value="unreported">Normal</option>
              </select>
              <AdminIcon
                name="chevronDown"
                size={15}
                className="pointer-events-none absolute right-3.5 text-[var(--color-muted)]"
              />
            </div>
          </div>
        </div>

        {/* Messages Table */}
        <MessagesTable
          messages={messages}
          isLoading={isLoading}
          errorMessage={errorMessage}
          hasActiveFilter={hasActiveFilter}
          onRetry={() => setReloadKey((k) => k + 1)}
          onResetFilter={handleResetFilter}
          onViewDetail={(message) => setDetailMessageId(message.id)}
        />
      </section>

      {/* Pagination */}
      {!isLoading && !errorMessage && messages.length > 0 && (
        <AdminPagination
          pagination={pagination}
          itemLabel="pesan"
          onPageChange={setPage}
          disabled={isLoading}
        />
      )}

      {/* Detail Modal */}
      {detailMessageId && (
        <MessageDetailModal
          key={detailMessageId}
          messageId={detailMessageId}
          onClose={() => setDetailMessageId(null)}
        />
      )}
    </div>
  );
}
