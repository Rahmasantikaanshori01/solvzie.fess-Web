"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import { UsersTable } from "@/components/users/UsersTable";
import { UsersPagination } from "@/components/users/UsersPagination";
import { UserDetailModal } from "@/components/users/UserDetailModal";
import { UserStatusConfirmModal } from "@/components/users/UserStatusConfirmModal";
import { getAdminUsers } from "@/lib/services/users";
import type {
  AdminUser,
  UserStatusFilter,
  UsersPagination as UsersPaginationMeta,
} from "@/lib/types/users";

const PER_PAGE = 10;

export function UsersView() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<UserStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<UsersPaginationMeta>({
    currentPage: 1,
    lastPage: 1,
    perPage: PER_PAGE,
    total: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [detailUserId, setDetailUserId] = useState<string | null>(null);
  const [statusTargetUser, setStatusTargetUser] = useState<AdminUser | null>(
    null,
  );

  // Debounce search input so API isn't called on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();

    const fetchUsers = async () => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const result = await getAdminUsers({
          search: debouncedSearch,
          status: statusFilter,
          page,
          perPage: PER_PAGE,
          signal: controller.signal,
        });
        setUsers(result.items);
        setPagination(result.pagination);
      } catch (err) {
        if (controller.signal.aborted) return;
        setErrorMessage(
          err instanceof Error ? err.message : "Gagal memuat data user.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void fetchUsers();
    return () => controller.abort();
  }, [debouncedSearch, statusFilter, page, reloadKey]);

  const handleStatusFilterChange = (nextStatus: UserStatusFilter) => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleResetFilter = useCallback(() => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("all");
    setPage(1);
  }, []);

  const handleStatusUpdated = useCallback((updatedUser: AdminUser) => {
    setStatusTargetUser(null);
    setUsers((prev) =>
      prev.map((item) => (item.id === updatedUser.id ? updatedUser : item)),
    );
    setReloadKey((k) => k + 1);
  }, []);

  const hasActiveFilter =
    debouncedSearch.length > 0 || statusFilter !== "all";

  return (
    <div>
      <section aria-label="Daftar Pengguna" className="admin-card p-4 sm:p-5">
        {/* Toolbar: Search + Status Filter */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex min-h-[44px] flex-1 items-center rounded-xl border border-[#8FD3F0]/80 bg-[#8FD3F0]/10 px-3.5 text-[var(--color-muted)] focus-within:border-[var(--color-purple)] focus-within:bg-[var(--color-white)]">
            <AdminIcon name="search" size={18} className="shrink-0" />
            <input
              type="search"
              aria-label="Cari username atau email"
              placeholder="Cari username atau email..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-transparent px-3 py-2 font-mono text-xs text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none sm:text-sm"
            />
          </label>

          <div className="relative inline-flex items-center sm:w-52">
            <select
              aria-label="Filter status user"
              value={statusFilter}
              onChange={(e) =>
                handleStatusFilterChange(e.target.value as UserStatusFilter)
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

        {/* Users Table */}
        <UsersTable
          users={users}
          isLoading={isLoading}
          errorMessage={errorMessage}
          hasActiveFilter={hasActiveFilter}
          onRetry={() => setReloadKey((k) => k + 1)}
          onResetFilter={handleResetFilter}
          onViewDetail={(user) => setDetailUserId(user.id)}
          onRequestToggleStatus={(user) => setStatusTargetUser(user)}
        />
      </section>

      {/* Pagination */}
      {!isLoading && !errorMessage && users.length > 0 && (
        <UsersPagination
          pagination={pagination}
          onPageChange={setPage}
          disabled={isLoading}
        />
      )}

      {/* Modals */}
      {detailUserId && (
        <UserDetailModal
          key={detailUserId}
          userId={detailUserId}
          onClose={() => setDetailUserId(null)}
        />
      )}
      {statusTargetUser && (
        <UserStatusConfirmModal
          key={statusTargetUser.id}
          user={statusTargetUser}
          onCancel={() => setStatusTargetUser(null)}
          onSuccess={handleStatusUpdated}
        />
      )}
    </div>
  );
}
