"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import {
  getAdminPremiumOrderDetail,
  getAdminPremiumOrders,
  getAdminPremiumOrdersSummary,
} from "@/lib/services/premiumOrders";
import type {
  AdminPremiumOrder,
  PremiumOrderStatusFilter,
  PremiumOrdersPagination,
  PremiumOrdersSummary,
} from "@/lib/types/premiumOrders";
import {
  PremiumOrderActionModal,
  type OrderActionMode,
} from "./PremiumOrderActionModal";
import { PremiumOrderDetailPanel } from "./PremiumOrderDetailPanel";
import { PremiumOrdersTable } from "./PremiumOrdersTable";
import { PremiumOrderSummaryCards } from "./PremiumOrderSummaryCards";
import { ProofLightboxModal } from "./ProofLightboxModal";

const PER_PAGE = 5;

function subscribeDesktop(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia("(min-width: 1280px)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getDesktopSnapshot() {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(min-width: 1280px)").matches;
}

const getServerDesktopSnapshot = () => true;

export function PremiumOrdersView() {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getServerDesktopSnapshot,
  );
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<PremiumOrderStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);

  const [summary, setSummary] = useState<PremiumOrdersSummary | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const [orders, setOrders] = useState<AdminPremiumOrder[]>([]);
  const [pagination, setPagination] = useState<PremiumOrdersPagination>({
    currentPage: 1,
    lastPage: 1,
    perPage: PER_PAGE,
    total: 0,
  });
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] =
    useState<AdminPremiumOrder | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailReloadKey, setDetailReloadKey] = useState(0);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const [actionState, setActionState] = useState<{
    order: AdminPremiumOrder;
    mode: OrderActionMode;
  } | null>(null);

  const [lightbox, setLightbox] = useState<{
    imageUrl: string;
    orderCode: string;
  } | null>(null);

  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch real summary counts from backend pagination meta
  useEffect(() => {
    const controller = new AbortController();

    const loadSummary = async () => {
      setSummaryLoading(true);
      setSummaryError(null);
      try {
        const result = await getAdminPremiumOrdersSummary(controller.signal);
        if (!controller.signal.aborted) {
          setSummary(result);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setSummaryError(
            err instanceof Error ? err.message : "Gagal memuat ringkasan.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setSummaryLoading(false);
        }
      }
    };

    void loadSummary();
    return () => controller.abort();
  }, [reloadKey]);

  // Fetch orders list
  useEffect(() => {
    const controller = new AbortController();

    const loadOrders = async () => {
      setListLoading(true);
      setListError(null);
      try {
        const result = await getAdminPremiumOrders({
          page,
          perPage: PER_PAGE,
          status: statusFilter,
          search: debouncedSearch,
          signal: controller.signal,
        });
        if (!controller.signal.aborted) {
          setOrders(result.items);
          setPagination(result.pagination);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setListError(
            err instanceof Error
              ? err.message
              : "Gagal memuat daftar order premium.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setListLoading(false);
        }
      }
    };

    void loadOrders();
    return () => controller.abort();
  }, [page, statusFilter, debouncedSearch, reloadKey]);

  // Fetch detail for selected order
  useEffect(() => {
    if (!selectedOrderId) return;

    const controller = new AbortController();
    const loadDetail = async () => {
      setDetailLoading(true);
      setDetailError(null);
      try {
        const detail = await getAdminPremiumOrderDetail(
          selectedOrderId,
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setSelectedOrder(detail);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setDetailError(
            err instanceof Error
              ? err.message
              : "Gagal memuat detail order premium.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setDetailLoading(false);
        }
      }
    };

    void loadDetail();
    return () => controller.abort();
  }, [selectedOrderId, detailReloadKey]);

  const handleStatusFilterChange = useCallback(
    (next: PremiumOrderStatusFilter) => {
      setStatusFilter(next);
      setPage(1);
    },
    [],
  );

  const handleResetFilter = useCallback(() => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatusFilter("all");
    setPage(1);
  }, []);

  const handleSelectOrder = useCallback((order: AdminPremiumOrder) => {
    setSelectedOrderId(order.id);
    setSelectedOrder(order);
    setDetailError(null);
    setMobileDetailOpen(true);
  }, []);

  const handleActionSuccess = useCallback(
    (updated: AdminPremiumOrder, message: string) => {
      setActionState(null);
      setSelectedOrder(updated);
      setSelectedOrderId(updated.id);
      setFeedbackMessage(message);
      setReloadKey((k) => k + 1);
      setDetailReloadKey((k) => k + 1);
    },
    [],
  );

  const hasActiveFilter =
    debouncedSearch.length > 0 || statusFilter !== "all";

  return (
    <div>
      {/* Feedback banner */}
      {feedbackMessage && (
        <div
          role="status"
          className="mb-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-4 py-3 font-mono text-xs font-bold text-emerald-900 shadow-sm sm:text-sm"
        >
          <span className="flex items-center gap-2">
            <AdminIcon
              name="checkCircle"
              size={18}
              className="shrink-0 text-emerald-600"
            />
            {feedbackMessage}
          </span>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            aria-label="Tutup pesan"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-emerald-700 hover:bg-emerald-100"
          >
            <AdminIcon name="close" size={16} />
          </button>
        </div>
      )}

      {/* 4 Summary Cards */}
      <PremiumOrderSummaryCards
        summary={summary}
        isLoading={summaryLoading}
        errorMessage={summaryError}
      />

      {/* Main Split Layout: Table (Left) + Detail Panel (Right on xl+) */}
      <div className="grid grid-cols-1 items-start gap-6 pt-2 xl:grid-cols-[minmax(0,1.65fr)_minmax(340px,1fr)]">
        <PremiumOrdersTable
          orders={orders}
          pagination={pagination}
          selectedOrderId={selectedOrderId}
          searchInput={searchInput}
          statusFilter={statusFilter}
          isLoading={listLoading}
          errorMessage={listError}
          hasActiveFilter={hasActiveFilter}
          onSearchChange={setSearchInput}
          onStatusFilterChange={handleStatusFilterChange}
          onPageChange={setPage}
          onRetry={() => setReloadKey((k) => k + 1)}
          onResetFilter={handleResetFilter}
          onSelectOrder={handleSelectOrder}
        />

        {/* Desktop side detail panel */}
        {isDesktop && (
          <PremiumOrderDetailPanel
            order={selectedOrder}
            isLoading={detailLoading}
            errorMessage={detailError}
            showBackButton={Boolean(selectedOrder)}
            onBack={() => {
              setSelectedOrderId(null);
              setSelectedOrder(null);
              setDetailError(null);
            }}
            onRetry={() => setDetailReloadKey((k) => k + 1)}
            onOpenLightbox={(imageUrl, orderCode) =>
              setLightbox({ imageUrl, orderCode })
            }
            onRequestApprove={(order) =>
              setActionState({ order, mode: "approve" })
            }
            onRequestReject={(order) =>
              setActionState({ order, mode: "reject" })
            }
          />
        )}
      </div>

      {/* Tablet & Mobile Detail Modal */}
      {!isDesktop && mobileDetailOpen && selectedOrderId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Detail pesanan premium"
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0F3F52]/75 p-4 backdrop-blur-[1px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileDetailOpen(false);
          }}
        >
          <div className="my-auto w-full max-w-lg pt-3">
            <PremiumOrderDetailPanel
              order={selectedOrder}
              isLoading={detailLoading}
              errorMessage={detailError}
              showBackButton
              onBack={() => setMobileDetailOpen(false)}
              onRetry={() => setDetailReloadKey((k) => k + 1)}
              onOpenLightbox={(imageUrl, orderCode) =>
                setLightbox({ imageUrl, orderCode })
              }
              onRequestApprove={(order) =>
                setActionState({ order, mode: "approve" })
              }
              onRequestReject={(order) =>
                setActionState({ order, mode: "reject" })
              }
            />
          </div>
        </div>
      )}

      {/* Action Confirm Modal (Approve / Reject) */}
      {actionState && (
        <PremiumOrderActionModal
          order={actionState.order}
          mode={actionState.mode}
          onCancel={() => setActionState(null)}
          onSuccess={handleActionSuccess}
        />
      )}

      {/* Proof Image Lightbox */}
      {lightbox && (
        <ProofLightboxModal
          imageUrl={lightbox.imageUrl}
          orderCode={lightbox.orderCode}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
