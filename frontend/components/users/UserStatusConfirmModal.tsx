"use client";

import { useEffect, useRef, useState } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import { updateAdminUserStatus } from "@/lib/services/users";
import type { AdminUser, UserStatus } from "@/lib/types/users";

interface UserStatusConfirmModalProps {
  user: AdminUser | null;
  onCancel: () => void;
  onSuccess: (updatedUser: AdminUser) => void;
}

export function UserStatusConfirmModal({
  user,
  onCancel,
  onSuccess,
}: UserStatusConfirmModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!user) return;

    cancelBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onCancel();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [user, isSubmitting, onCancel]);

  if (!user) return null;

  const isCurrentlyActive = user.status === "active";
  const nextStatus: UserStatus = isCurrentlyActive ? "inactive" : "active";
  const actionLabel = isCurrentlyActive ? "Nonaktifkan" : "Aktifkan";

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const updated = await updateAdminUserStatus(user.id, nextStatus);
      onSuccess({
        ...user,
        ...updated,
        status: updated.status || nextStatus,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal mengubah status user.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3F52]/70 p-4 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onCancel();
      }}
    >
      <div className="admin-card relative w-full max-w-md p-6 pt-8 text-center">
        <div className="mb-3 flex justify-center">
          <h2
            id="status-confirm-title"
            className="admin-pill-title -mt-11 -rotate-3 bg-[var(--color-purple)] px-5 py-1 text-sm sm:text-base"
          >
            Konfirmasi Status
          </h2>
        </div>

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--color-white)] bg-purple-100 text-[var(--color-purple)] shadow-sm">
          <AdminIcon name="power" size={26} />
        </div>

        <div className="admin-card-dashed p-4">
          <p className="font-mono text-xs leading-relaxed text-[var(--color-ink)] sm:text-sm">
            Apakah Anda yakin ingin{" "}
            <span className="font-bold">{actionLabel.toLowerCase()}</span> akun{" "}
            <span className="font-bold text-[var(--color-teal-dark)]">
              {user.username}
            </span>
            ?
          </p>
          <p className="mt-1.5 font-mono text-xs text-[var(--color-muted)]">
            Status akan berubah dari{" "}
            <span className="font-bold">
              {isCurrentlyActive ? "Aktif" : "Nonaktif"}
            </span>{" "}
            menjadi{" "}
            <span className="font-bold">
              {isCurrentlyActive ? "Nonaktif" : "Aktif"}
            </span>
            .
          </p>

          {errorMessage && (
            <p
              role="alert"
              className="mt-3 rounded-lg bg-rose-50 px-3 py-2 font-mono text-xs text-[var(--color-danger)]"
            >
              {errorMessage}
            </p>
          )}
        </div>

        <div className="mt-5 flex gap-3">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="flex-1 min-h-[44px] rounded-full border-2 border-[var(--color-white)] bg-[var(--color-pink)] px-4 py-2 font-sans text-sm font-bold text-[var(--color-ink)] shadow-[0_4px_0_rgba(14,74,94,0.2)] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => void handleConfirm()}
            className={[
              "flex-1 min-h-[44px] rounded-full border-2 border-[var(--color-white)] px-4 py-2 font-sans text-sm font-bold text-[var(--color-white)] shadow-[0_4px_0_rgba(14,74,94,0.28)] transition-opacity hover:opacity-95 disabled:opacity-60",
              isCurrentlyActive
                ? "bg-gradient-to-r from-[var(--color-orange)] to-[var(--color-magenta)]"
                : "bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)]",
            ].join(" ")}
          >
            {isSubmitting ? "Menyimpan..." : `Ya, ${actionLabel}`}
          </button>
        </div>
      </div>
    </div>
  );
}
