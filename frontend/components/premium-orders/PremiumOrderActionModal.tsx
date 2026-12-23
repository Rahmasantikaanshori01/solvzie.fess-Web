"use client";

import { useEffect, useRef, useState } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import {
  approveAdminPremiumOrder,
  rejectAdminPremiumOrder,
} from "@/lib/services/premiumOrders";
import type { AdminPremiumOrder } from "@/lib/types/premiumOrders";
import { formatRupiah } from "./PremiumOrderBadges";

export type OrderActionMode = "approve" | "reject";

interface PremiumOrderActionModalProps {
  order: AdminPremiumOrder;
  mode: OrderActionMode;
  onCancel: () => void;
  onSuccess: (updated: AdminPremiumOrder, message: string) => void;
}

export function PremiumOrderActionModal({
  order,
  mode,
  onCancel,
  onSuccess,
}: PremiumOrderActionModalProps) {
  const [reason, setReason] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isApprove = mode === "approve";
  const trimmedReason = reason.trim();

  useEffect(() => {
    if (isApprove) {
      cancelBtnRef.current?.focus();
    } else {
      textareaRef.current?.focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) onCancel();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isApprove, isSubmitting, onCancel]);

  const handleConfirm = async () => {
    setSubmitError(null);
    setValidationError(null);

    if (!isApprove) {
      if (trimmedReason.length < 3) {
        setValidationError("Alasan penolakan wajib diisi minimal 3 karakter.");
        textareaRef.current?.focus();
        return;
      }
      if (trimmedReason.length > 500) {
        setValidationError("Alasan penolakan maksimal 500 karakter.");
        textareaRef.current?.focus();
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (isApprove) {
        const updated = await approveAdminPremiumOrder(order.id);
        onSuccess(
          updated,
          `Order ${updated.orderCode} disetujui dan membership user telah diaktifkan.`,
        );
      } else {
        const updated = await rejectAdminPremiumOrder(order.id, trimmedReason);
        onSuccess(updated, `Order ${updated.orderCode} berhasil ditolak.`);
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : isApprove
            ? "Gagal menyetujui order premium."
            : "Gagal menolak order premium.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-action-title"
      className="fixed inset-0 z-[55] flex items-center justify-center bg-[#0F3F52]/75 p-4 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onCancel();
      }}
    >
      <div className="admin-card relative w-full max-w-md p-6 pt-8">
        <div className="mb-3 flex justify-center">
          <h2
            id="order-action-title"
            className={`admin-pill-title -mt-11 -rotate-2 px-5 py-1 text-sm sm:text-base ${
              isApprove ? "bg-[var(--color-green-dark)]" : "bg-[var(--color-danger)]"
            }`}
          >
            {isApprove ? "Konfirmasi Approve" : "Konfirmasi Reject"}
          </h2>
        </div>

        <div
          className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--color-white)] shadow-sm ${
            isApprove
              ? "bg-emerald-100 text-[#047857]"
              : "bg-rose-100 text-[var(--color-danger)]"
          }`}
        >
          <AdminIcon name={isApprove ? "checkCircle" : "xCircle"} size={28} />
        </div>

        <div className="admin-card-dashed p-4">
          <p className="text-center font-mono text-xs leading-relaxed text-[var(--color-ink)] sm:text-sm">
            {isApprove ? (
              <>
                Setujui order{" "}
                <span className="font-bold text-[var(--color-teal-dark)]">
                  {order.orderCode}
                </span>{" "}
                milik{" "}
                <span className="font-bold">
                  @{order.user?.username ?? "-"}
                </span>{" "}
                ({order.planCode} · {formatRupiah(order.amount)})?
              </>
            ) : (
              <>
                Tolak order{" "}
                <span className="font-bold text-[var(--color-teal-dark)]">
                  {order.orderCode}
                </span>{" "}
                milik{" "}
                <span className="font-bold">
                  @{order.user?.username ?? "-"}
                </span>
                ?
              </>
            )}
          </p>

          {isApprove ? (
            <p className="mt-2 text-center font-mono text-xs text-[var(--color-muted)]">
              Backend akan mengaktifkan atau memperpanjang membership Premium
              pengguna selama {order.durationDays} hari.
            </p>
          ) : (
            <div className="mt-4">
              <label
                htmlFor="rejection-reason"
                className="block font-sans text-xs font-bold uppercase tracking-wide text-[var(--color-teal-dark)]"
              >
                Alasan Penolakan <span className="text-[var(--color-danger)]">*</span>
              </label>
              <textarea
                ref={textareaRef}
                id="rejection-reason"
                rows={4}
                maxLength={500}
                disabled={isSubmitting}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Contoh: Bukti pembayaran tidak terbaca atau nominal tidak sesuai."
                className="mt-1.5 w-full resize-none rounded-xl border border-[#8FD3F0] bg-[#F8FBFC] p-3 font-mono text-xs text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-purple)] focus:bg-[var(--color-white)] focus:outline-none sm:text-sm"
              />
              <div className="mt-1 flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--color-muted)]">
                <span>Minimal 3 karakter</span>
                <span>{reason.length}/500</span>
              </div>
              {validationError && (
                <p
                  role="alert"
                  className="mt-1.5 font-mono text-xs font-bold text-[var(--color-danger)]"
                >
                  {validationError}
                </p>
              )}
            </div>
          )}

          {submitError && (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-dashed border-[#F0568C] bg-rose-50 px-3 py-2 font-mono text-xs text-[var(--color-danger)]"
            >
              {submitError}
            </p>
          )}
        </div>

        <div className="mt-5 flex gap-3">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="min-h-[44px] flex-1 rounded-full border-2 border-[var(--color-border-subtle)] bg-[var(--color-white)] px-4 py-2 font-sans text-sm font-bold text-[var(--color-ink)] transition-colors hover:bg-purple-50 disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void handleConfirm()}
            className={`min-h-[44px] flex-1 rounded-full border-2 border-[var(--color-white)] px-4 py-2 font-sans text-sm font-bold text-[var(--color-white)] shadow-[0_4px_0_rgba(14,74,94,0.28)] transition-opacity hover:opacity-95 disabled:opacity-60 ${
              isApprove
                ? "bg-[var(--color-green-dark)]"
                : "bg-[var(--color-danger)]"
            }`}
          >
            {isSubmitting
              ? "Memproses..."
              : isApprove
                ? "Ya, Approve"
                : "Ya, Reject"}
          </button>
        </div>
      </div>
    </div>
  );
}
