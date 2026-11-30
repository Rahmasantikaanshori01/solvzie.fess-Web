"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import { formatCount } from "@/lib/services/dashboard";
import { getAdminNglDetail } from "@/lib/services/ngls";
import { formatDateTime } from "@/lib/utils/api";
import type { AdminNglDetail } from "@/lib/types/ngls";
import { NglStatusBadge, NglTypeBadge } from "./NglBadges";

interface NglDetailModalProps {
  nglId: string;
  onClose: () => void;
}

export function NglDetailModal({ nglId, onClose }: NglDetailModalProps) {
  const [detail, setDetail] = useState<AdminNglDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const handleRetry = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await getAdminNglDetail(nglId);
      setDetail(data);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal memuat detail NGL.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [nglId]);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await getAdminNglDetail(nglId, controller.signal);
        if (!controller.signal.aborted) {
          setDetail(data);
          setErrorMessage(null);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setErrorMessage(
            err instanceof Error ? err.message : "Gagal memuat detail NGL.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void load();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      controller.abort();
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [nglId, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ngl-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3F52]/70 p-4 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="admin-card relative w-full max-w-md p-5 pt-7 sm:p-6 sm:pt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="ngl-detail-title"
            className="admin-pill-title -mt-10 -rotate-3 bg-gradient-to-r from-[var(--color-magenta)] to-[var(--color-purple)] px-4 py-1 text-sm sm:text-base"
          >
            Detail NGL
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup detail NGL"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-muted)] transition-colors hover:bg-purple-50 hover:text-[var(--color-ink)]"
          >
            <AdminIcon name="close" size={20} />
          </button>
        </div>

        <div className="admin-card-dashed p-4 sm:p-5">
          {isLoading ? (
            <div aria-busy="true" className="space-y-4">
              <div className="space-y-2">
                <div className="h-5 w-48 animate-pulse rounded bg-purple-100" />
                <div className="h-4 w-32 animate-pulse rounded bg-purple-50" />
              </div>
              <div className="flex gap-2">
                <div className="h-6 w-20 animate-pulse rounded-full bg-purple-100" />
                <div className="h-6 w-16 animate-pulse rounded-full bg-purple-100" />
              </div>
              <div className="space-y-2 pt-2">
                <div className="h-4 w-full animate-pulse rounded bg-purple-50" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-purple-50" />
              </div>
            </div>
          ) : errorMessage ? (
            <div role="alert" className="py-4 text-center">
              <p className="font-sans text-base font-bold text-[var(--color-ink)]">
                Gagal memuat detail NGL
              </p>
              <p className="mt-1 font-mono text-xs text-[var(--color-danger)]">
                {errorMessage}
              </p>
              <button
                type="button"
                onClick={() => void handleRetry()}
                className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-full bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-5 py-2 font-sans text-sm font-bold text-[var(--color-white)]"
              >
                Coba lagi
              </button>
            </div>
          ) : detail ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-sans text-lg font-bold text-[var(--color-teal-dark)]">
                  {detail.title}
                </h3>
                <p className="mt-0.5 font-mono text-xs text-[var(--color-muted)]">
                  Pemilik: <span className="font-bold">@{detail.ownerUsername}</span>
                  {detail.ownerEmail ? ` (${detail.ownerEmail})` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <NglTypeBadge type={detail.type} />
                <NglStatusBadge status={detail.status} />
              </div>

              <dl className="grid grid-cols-1 gap-3 border-t border-[var(--color-border-subtle)] pt-3 font-mono text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-[var(--color-muted)]">Jumlah Pesan</dt>
                  <dd className="mt-0.5 text-sm font-bold text-[var(--color-teal-dark)]">
                    {formatCount(detail.messagesCount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--color-muted)]">Tanggal Dibuat</dt>
                  <dd className="mt-0.5 font-bold text-[var(--color-ink)]">
                    {formatDateTime(detail.createdAt)}
                  </dd>
                </div>
                {detail.slug && (
                  <div className="sm:col-span-2">
                    <dt className="text-[var(--color-muted)]">Slug / Kode</dt>
                    <dd className="mt-0.5 font-bold text-[var(--color-purple)]">
                      {detail.slug}
                    </dd>
                  </div>
                )}
              </dl>

              {detail.description && (
                <div className="border-t border-[var(--color-border-subtle)] pt-3">
                  <p className="font-mono text-xs text-[var(--color-muted)]">
                    Deskripsi
                  </p>
                  <p className="mt-1 font-mono text-xs text-[var(--color-ink)]">
                    {detail.description}
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] items-center justify-center rounded-full border-2 border-[var(--color-white)] bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-6 py-2 font-sans text-sm font-bold text-[var(--color-white)] shadow-[0_4px_0_rgba(14,74,94,0.28)] hover:opacity-95"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
