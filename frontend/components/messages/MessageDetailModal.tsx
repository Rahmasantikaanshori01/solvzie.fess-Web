"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import { getAdminMessageDetail } from "@/lib/services/messages";
import { formatDateTime } from "@/lib/utils/api";
import type { AdminMessageDetail } from "@/lib/types/messages";
import { MessageReportBadge } from "./MessageReportBadge";

interface MessageDetailModalProps {
  messageId: string;
  onClose: () => void;
}

export function MessageDetailModal({
  messageId,
  onClose,
}: MessageDetailModalProps) {
  const [detail, setDetail] = useState<AdminMessageDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const handleRetry = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await getAdminMessageDetail(messageId);
      setDetail(data);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal memuat detail message.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [messageId]);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await getAdminMessageDetail(messageId, controller.signal);
        if (!controller.signal.aborted) {
          setDetail(data);
          setErrorMessage(null);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setErrorMessage(
            err instanceof Error ? err.message : "Gagal memuat detail message.",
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
  }, [messageId, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="message-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3F52]/70 p-4 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="admin-card relative w-full max-w-lg p-5 pt-7 sm:p-6 sm:pt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="message-detail-title"
            className="admin-pill-title -mt-10 -rotate-3 bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-4 py-1 text-sm sm:text-base"
          >
            Detail Message
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pesan"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-muted)] transition-colors hover:bg-purple-50 hover:text-[var(--color-ink)]"
          >
            <AdminIcon name="close" size={20} />
          </button>
        </div>

        <div className="admin-card-dashed p-4 sm:p-5">
          {isLoading ? (
            <div aria-busy="true" className="space-y-4">
              <div className="space-y-2 rounded-xl bg-purple-50/70 p-4">
                <div className="h-4 w-full animate-pulse rounded bg-purple-100" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-purple-100" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-purple-100" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="h-4 w-28 animate-pulse rounded bg-purple-50" />
                <div className="h-4 w-28 animate-pulse rounded bg-purple-50" />
              </div>
            </div>
          ) : errorMessage ? (
            <div role="alert" className="py-4 text-center">
              <p className="font-sans text-base font-bold text-[var(--color-ink)]">
                Gagal memuat detail Message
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--color-muted)]">
                  Isi Pesan Anonim
                </span>
                <MessageReportBadge report={detail.report} />
              </div>

              <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[#8FD3F0]/10 p-3.5">
                <p className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[var(--color-ink)] sm:text-sm">
                  {detail.content}
                </p>
              </div>

              <dl className="grid grid-cols-1 gap-3 border-t border-[var(--color-border-subtle)] pt-3 font-mono text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-[var(--color-muted)]">NGL Tujuan</dt>
                  <dd className="mt-0.5 font-bold text-[var(--color-teal-dark)]">
                    {detail.nglTitle}
                    {detail.nglType ? ` (${detail.nglType})` : ""}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--color-muted)]">Pemilik NGL</dt>
                  <dd className="mt-0.5 font-bold text-[var(--color-ink)]">
                    @{detail.ownerUsername}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[var(--color-muted)]">Waktu Diterima</dt>
                  <dd className="mt-0.5 font-bold text-[var(--color-ink)]">
                    {formatDateTime(detail.receivedAt)}
                  </dd>
                </div>
              </dl>

              {detail.report.isReported && (
                <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-3.5">
                  <p className="font-sans text-xs font-bold uppercase tracking-wide text-[var(--color-ink)]">
                    Informasi Laporan ({detail.report.reportCount} laporan)
                  </p>
                  {detail.report.reasons.length > 0 ? (
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 font-mono text-xs text-[var(--color-danger)]">
                      {detail.report.reasons.map((reason, idx) => (
                        <li key={idx}>{reason}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 font-mono text-xs text-[var(--color-muted)]">
                      Pesan ini ditandai sebagai dilaporkan tanpa keterangan tambahan.
                    </p>
                  )}
                  {detail.report.reportedAt && (
                    <p className="mt-2 font-mono text-[11px] text-[var(--color-muted)]">
                      Dilaporkan pada: {formatDateTime(detail.report.reportedAt)}
                    </p>
                  )}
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
