"use client";

import { useEffect, useState } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import { fetchAdminPremiumOrderProofBlob } from "@/lib/services/premiumOrders";
import type { AdminPremiumOrder } from "@/lib/types/premiumOrders";
import { formatDateTime } from "@/lib/utils/api";
import { OrderStatusBadge, formatRupiah } from "./PremiumOrderBadges";

interface PremiumOrderDetailPanelProps {
  order: AdminPremiumOrder | null;
  isLoading: boolean;
  errorMessage: string | null;
  showBackButton?: boolean;
  onBack?: () => void;
  onRetry?: () => void;
  onOpenLightbox: (imageUrl: string, orderCode: string) => void;
  onRequestApprove: (order: AdminPremiumOrder) => void;
  onRequestReject: (order: AdminPremiumOrder) => void;
}

export function PremiumOrderDetailPanel({
  order,
  isLoading,
  errorMessage,
  showBackButton = false,
  onBack,
  onRetry,
  onOpenLightbox,
  onRequestApprove,
  onRequestReject,
}: PremiumOrderDetailPanelProps) {
  const [proofState, setProofState] = useState<{
    orderId: string;
    url: string | null;
    error: string | null;
  }>({ orderId: "", url: null, error: null });

  const orderId = order?.id ?? "";
  const hasProof = Boolean(order?.hasPaymentProof);

  useEffect(() => {
    if (!orderId || !hasProof) {
      return;
    }

    const controller = new AbortController();
    let objectUrl: string | null = null;

    const loadProof = async () => {
      try {
        objectUrl = await fetchAdminPremiumOrderProofBlob(
          orderId,
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setProofState({ orderId, url: objectUrl, error: null });
        } else {
          URL.revokeObjectURL(objectUrl);
          objectUrl = null;
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setProofState({
            orderId,
            url: null,
            error:
              err instanceof Error
                ? err.message
                : "Gagal memuat bukti pembayaran.",
          });
        }
      }
    };

    void loadProof();

    return () => {
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [orderId, hasProof]);

  const isProofLoading = Boolean(orderId && hasProof && proofState.orderId !== orderId);
  const proofUrl = proofState.orderId === orderId ? proofState.url : null;
  const proofError = proofState.orderId === orderId ? proofState.error : null;

  return (
    <aside
      aria-label="Detail Pesanan"
      className="admin-card relative flex min-w-0 flex-col p-4 pt-7 sm:p-5 sm:pt-8"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="admin-pill-title absolute left-4 top-0 -translate-y-1/2 -rotate-2 bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-4 py-1 text-xs sm:left-5 sm:text-sm">
          Detail Pesanan
        </h2>
        <div className="ml-auto">
          {showBackButton && onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3 py-1 font-sans text-xs font-bold text-[var(--color-purple)] transition-colors hover:bg-purple-50 sm:text-sm"
            >
              <AdminIcon name="arrowLeft" size={15} />
              Kembali
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div aria-busy="true" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 animate-pulse rounded-full bg-purple-100" />
            <div className="space-y-2">
              <div className="h-4 w-32 animate-pulse rounded bg-purple-100" />
              <div className="h-3 w-40 animate-pulse rounded bg-purple-50" />
            </div>
          </div>
          <div className="space-y-2.5 border-t border-[var(--color-border-subtle)] pt-4">
            <div className="h-4 w-full animate-pulse rounded bg-purple-50" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-purple-50" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-purple-50" />
          </div>
          <div className="h-28 w-full animate-pulse rounded-xl bg-purple-100" />
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="admin-card-dashed flex min-h-[260px] flex-col items-center justify-center p-6 text-center"
        >
          <p className="font-sans text-base font-bold text-[var(--color-ink)]">
            Gagal memuat detail pesanan
          </p>
          <p className="mt-1 font-mono text-xs text-[var(--color-danger)]">
            {errorMessage}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 inline-flex min-h-[38px] items-center justify-center rounded-full bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-5 py-1.5 font-sans text-xs font-bold text-[var(--color-white)]"
            >
              Coba lagi
            </button>
          )}
        </div>
      ) : !order ? (
        <div className="admin-card-dashed flex min-h-[260px] flex-col items-center justify-center p-6 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-[var(--color-purple)]">
            <AdminIcon name="crown" size={24} />
          </div>
          <p className="font-sans text-base font-bold text-[var(--color-teal-dark)]">
            Pilih pesanan untuk melihat detail
          </p>
          <p className="mt-1 max-w-xs font-mono text-xs text-[var(--color-muted)]">
            Klik tombol Detail pada tabel di sebelah kiri untuk meninjau bukti
            pembayaran dan memproses pesanan.
          </p>
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-4">
          {/* User & Order Meta */}
          <div className="flex items-start gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-[var(--color-white)] bg-purple-100 text-[var(--color-purple)] shadow-sm">
              <AdminIcon name="user" size={26} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-sans text-lg font-bold text-[var(--color-teal-dark)]">
                  {order.user?.username ?? "-"}
                </p>
                {order.user?.status && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-sans text-[11px] font-bold ${
                      order.user.status === "active"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {order.user.status === "active" ? "User Aktif" : "Nonaktif"}
                  </span>
                )}
              </div>
              <dl className="mt-1 space-y-0.5 font-mono text-xs text-[var(--color-muted)]">
                <div>
                  Kode Order :{" "}
                  <span className="font-bold text-[var(--color-ink)]">
                    {order.orderCode}
                  </span>
                </div>
                <div>Tanggal : {formatDateTime(order.createdAt)}</div>
              </dl>
              <div className="mt-2">
                <OrderStatusBadge status={order.status} />
              </div>
            </div>
          </div>

          {/* Package, Price, Method */}
          <dl className="space-y-2.5 border-t border-[var(--color-border-subtle)] pt-3.5 font-mono text-xs sm:text-sm">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <AdminIcon name="crown" size={15} />
              </span>
              <dt className="w-16 text-[var(--color-muted)]">Paket</dt>
              <dd className="font-sans font-bold text-[var(--color-ink)]">
                : {order.planCode} ({order.durationDays} hari)
              </dd>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-yellow-100 text-amber-600">
                <AdminIcon name="coin" size={15} />
              </span>
              <dt className="w-16 text-[var(--color-muted)]">Harga</dt>
              <dd className="font-sans font-bold text-[var(--color-ink)]">
                : {formatRupiah(order.amount)}
              </dd>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[var(--color-teal)]">
                <AdminIcon
                  name={order.paymentMethod === "bank" ? "bank" : "qris"}
                  size={15}
                />
              </span>
              <dt className="w-16 text-[var(--color-muted)]">Metode</dt>
              <dd className="font-sans font-bold text-[var(--color-ink)]">
                : {order.paymentMethod === "bank" ? "Bank" : "QRIS"}
              </dd>
            </div>
          </dl>

          {/* Payment Proof Box */}
          <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[#F8F5FF] p-3.5">
            <p className="mb-2.5 flex items-center gap-2 font-sans text-sm font-bold text-[var(--color-teal-dark)]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-200 text-[var(--color-purple)]">
                <AdminIcon name="card" size={13} />
              </span>
              Bukti Pembayaran
            </p>

            {!order.hasPaymentProof ? (
              <p className="font-mono text-xs text-[var(--color-muted)]">
                Tidak ada bukti pembayaran terlampir.
              </p>
            ) : isProofLoading ? (
              <div className="h-24 w-full animate-pulse rounded-xl bg-purple-100" />
            ) : proofError ? (
              <p role="alert" className="font-mono text-xs text-[var(--color-danger)]">
                {proofError}
              </p>
            ) : proofUrl ? (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenLightbox(proofUrl, order.orderCode)}
                  className="overflow-hidden rounded-xl border border-[var(--color-border-subtle)] bg-white shadow-sm transition-transform hover:scale-[1.02]"
                  aria-label="Perbesar bukti pembayaran"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={proofUrl}
                    alt={`Bukti pembayaran ${order.orderCode}`}
                    className="h-24 w-32 object-cover"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLightbox(proofUrl, order.orderCode)}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-full border border-[var(--color-border-subtle)] bg-white px-4 py-1.5 font-sans text-xs font-bold text-[var(--color-purple)] transition-colors hover:bg-purple-50"
                >
                  <AdminIcon name="search" size={15} />
                  Lihat Gambar
                </button>
              </div>
            ) : null}
          </div>

          {/* Review / Rejection info when already processed */}
          {order.status !== "pending" && (
            <div
              className={`rounded-xl border p-3 font-mono text-xs ${
                order.status === "approved"
                  ? "border-emerald-200 bg-emerald-50/80 text-emerald-900"
                  : "border-rose-200 bg-rose-50/80 text-rose-900"
              }`}
            >
              <p className="font-sans font-bold">
                {order.status === "approved"
                  ? "Pesanan sudah disetujui"
                  : "Pesanan sudah ditolak"}
              </p>
              {order.reviewedBy && (
                <p className="mt-1">Ditinjau oleh: {order.reviewedBy.username}</p>
              )}
              {order.reviewedAt && (
                <p className="mt-0.5">Waktu: {formatDateTime(order.reviewedAt)}</p>
              )}
              {order.expiresAt && order.status === "approved" && (
                <p className="mt-0.5">
                  Aktif sampai: {formatDateTime(order.expiresAt)}
                </p>
              )}
              {order.rejectionReason && order.status === "rejected" && (
                <p className="mt-1.5 break-words">
                  Alasan: <span className="font-bold">{order.rejectionReason}</span>
                </p>
              )}
            </div>
          )}

          {/* Action Buttons — ONLY for pending orders */}
          {order.status === "pending" && (
            <div className="mt-auto grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => onRequestApprove(order)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[var(--color-white)] bg-[var(--color-green)] px-4 py-2 font-sans text-sm font-bold text-[var(--color-teal-dark)] shadow-[0_4px_0_rgba(14,74,94,0.22)] transition-opacity hover:opacity-95"
              >
                <AdminIcon name="checkCircle" size={18} />
                Approve
              </button>
              <button
                type="button"
                onClick={() => onRequestReject(order)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border-2 border-[var(--color-white)] bg-[var(--color-pink)] px-4 py-2 font-sans text-sm font-bold text-[var(--color-white)] shadow-[0_4px_0_rgba(14,74,94,0.22)] transition-opacity hover:opacity-95"
              >
                <AdminIcon name="xCircle" size={18} />
                Reject
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
