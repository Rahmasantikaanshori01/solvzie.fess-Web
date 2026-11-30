"use client";

import { useEffect, useRef, useState } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import { logoutAdmin } from "@/lib/services/auth";

interface LogoutConfirmModalProps {
  onCancel: () => void;
  onSuccess: () => void;
}

export function LogoutConfirmModal({
  onCancel,
  onSuccess,
}: LogoutConfirmModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onCancel();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onCancel]);

  const handleConfirmLogout = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      await logoutAdmin();
      onSuccess();
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Gagal logout dari panel admin. Silakan coba lagi.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3F52]/70 p-4 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onCancel();
      }}
    >
      <section className="admin-card relative w-full max-w-[430px] p-6 pt-8 text-center">
        <div className="mb-3 flex justify-center">
          <h2
            id="logout-confirm-title"
            className="admin-pill-title -mt-11 -rotate-3 bg-[var(--color-purple)] px-5 py-1 text-base sm:text-lg"
          >
            Keluar dari Akun?
          </h2>
        </div>

        <div className="mx-auto mb-5 flex h-15 w-15 items-center justify-center rounded-full border-2 border-[var(--color-white)] bg-gradient-to-br from-purple-100 to-purple-200 text-[var(--color-purple)] shadow-[0_0_0_1.5px_var(--color-purple)]">
          <AdminIcon name="logout" size={30} />
        </div>

        <div className="admin-card-dashed p-4">
          <p className="font-mono text-xs leading-relaxed text-[var(--color-ink)] sm:text-sm">
            Apakah kamu yakin ingin logout dari panel admin ini?
          </p>

          {errorMessage && (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-dashed border-[#F0568C] bg-rose-50 px-3 py-2 font-mono text-xs text-[var(--color-danger)]"
            >
              {errorMessage}
            </p>
          )}
        </div>

        <div className="mt-6 flex gap-3.5">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="min-h-[46px] flex-1 rounded-full border-2 border-[var(--color-white)] bg-[var(--color-pink)] px-4 py-2 font-sans text-sm font-bold text-[var(--color-ink)] shadow-[0_4px_0_rgba(14,74,94,0.2)] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void handleConfirmLogout()}
            className="min-h-[46px] flex-1 rounded-full border-2 border-[var(--color-white)] bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-4 py-2 font-sans text-sm font-bold text-[var(--color-white)] shadow-[0_4px_0_rgba(14,74,94,0.28)] transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            {isSubmitting ? "Keluar..." : "Logout"}
          </button>
        </div>
      </section>
    </div>
  );
}
