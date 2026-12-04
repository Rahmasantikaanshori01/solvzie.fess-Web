"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/app/components/Icons";
import type { NoticeKind } from "@/app/lib/config";

export function NoticeDialog({
  notice,
  onClose,
}: {
  notice: NoticeKind | null;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (notice && !el.open) {
      el.showModal();
    } else if (!notice && el.open) {
      el.close();
    }
  }, [notice]);

  return (
    <dialog
      ref={dialog}
      className="notice-dialog"
      onCancel={onClose}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        className="dialog-close"
        onClick={onClose}
        aria-label="Tutup"
      >
        ×
      </button>
      <span className="feature-icon icon-purple">
        <Icon
          name={
            notice === "download"
              ? "download"
              : notice === "privacy"
                ? "shield"
                : "message"
          }
          size={28}
        />
      </span>
      <h2>
        {notice === "download"
          ? "Tautan unduhan belum tersedia"
          : notice === "privacy"
            ? "Kebijakan privasi"
            : "Kontak"}
      </h2>
      <p>
        {notice === "download"
          ? "File APK resmi belum ditautkan ke halaman ini. Silakan kembali setelah tautan unduhan tersedia."
          : notice === "privacy"
            ? "Dokumen kebijakan privasi resmi belum ditambahkan ke halaman ini."
            : "Informasi kontak resmi belum ditambahkan ke halaman ini."}
      </p>
      <button type="button" className="button button-purple" onClick={onClose}>
        Mengerti <Icon name="check" size={18} />
      </button>
    </dialog>
  );
}
