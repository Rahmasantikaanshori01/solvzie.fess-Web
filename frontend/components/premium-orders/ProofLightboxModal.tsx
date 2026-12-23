"use client";

import { useEffect, useRef } from "react";
import { AdminIcon } from "@/components/admin/Icons";

interface ProofLightboxModalProps {
  imageUrl: string;
  orderCode: string;
  onClose: () => void;
}

export function ProofLightboxModal({
  imageUrl,
  orderCode,
  onClose,
}: ProofLightboxModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Bukti pembayaran ${orderCode}`}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#072632]/85 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="admin-card relative w-full max-w-3xl p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="admin-pill-title -rotate-2 bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-4 py-1 text-xs sm:text-sm">
            Bukti Pembayaran · {orderCode}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau bukti pembayaran"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-muted)] transition-colors hover:bg-purple-50 hover:text-[var(--color-ink)]"
          >
            <AdminIcon name="close" size={20} />
          </button>
        </div>

        <div className="admin-card-dashed flex max-h-[75dvh] items-center justify-center overflow-auto bg-[#F8FBFC] p-3">
          {/* Blob URL comes from authenticated endpoint, so native img is required */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={`Bukti pembayaran untuk order ${orderCode}`}
            className="max-h-[70dvh] w-auto rounded-lg object-contain"
          />
        </div>
      </div>
    </div>
  );
}
