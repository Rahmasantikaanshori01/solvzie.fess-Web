"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import { formatCount } from "@/lib/services/dashboard";
import { formatJoinedDate, getAdminUserDetail } from "@/lib/services/users";
import type { AdminUserDetail } from "@/lib/types/users";
import { UserAvatar, UserStatusBadge } from "./UserBadgeAndAvatar";

interface UserDetailModalProps {
  userId: string | null;
  onClose: () => void;
}

export function UserDetailModal({ userId, onClose }: UserDetailModalProps) {
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const handleRetry = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await getAdminUserDetail(userId);
      setDetail(data);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Gagal memuat detail user.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;

    closeBtnRef.current?.focus();
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await getAdminUserDetail(userId, controller.signal);
        if (!controller.signal.aborted) {
          setDetail(data);
          setErrorMessage(null);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setErrorMessage(
            err instanceof Error ? err.message : "Gagal memuat detail user.",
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
  }, [userId, onClose]);

  if (!userId) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-detail-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F3F52]/70 p-4 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="admin-card relative w-full max-w-md p-5 pt-7 sm:p-6 sm:pt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="user-detail-title"
            className="admin-pill-title -mt-10 -rotate-3 bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-4 py-1 text-sm sm:text-base"
          >
            Detail User
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Tutup detail user"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-muted)] transition-colors hover:bg-purple-50 hover:text-[var(--color-ink)]"
          >
            <AdminIcon name="close" size={20} />
          </button>
        </div>

        <div className="admin-card-dashed p-4 sm:p-5">
          {isLoading ? (
            <div aria-busy="true" className="space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="h-14 w-14 animate-pulse rounded-full bg-purple-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-36 animate-pulse rounded bg-purple-100" />
                  <div className="h-4 w-48 animate-pulse rounded bg-purple-50" />
                </div>
              </div>
              <div className="space-y-2.5 pt-2">
                <div className="h-4 w-full animate-pulse rounded bg-purple-50" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-purple-50" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-purple-50" />
              </div>
            </div>
          ) : errorMessage ? (
            <div role="alert" className="py-4 text-center">
              <p className="font-sans text-base font-bold text-[var(--color-ink)]">
                Gagal memuat detail user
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <UserAvatar
                    username={detail.username}
                    avatarUrl={detail.avatarUrl}
                    size="lg"
                  />
                  <div>
                    <p className="font-sans text-lg font-bold text-[var(--color-teal-dark)]">
                      {detail.username}
                    </p>
                    <p className="font-mono text-xs text-[var(--color-muted)]">
                      {detail.email}
                    </p>
                  </div>
                </div>
                <UserStatusBadge status={detail.status} />
              </div>

              <dl className="grid grid-cols-1 gap-3 border-t border-[var(--color-border-subtle)] pt-3 font-mono text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-[var(--color-muted)]">Jumlah NGL</dt>
                  <dd className="mt-0.5 text-sm font-bold text-[var(--color-teal-dark)]">
                    {formatCount(detail.nglCount)}
                  </dd>
                </div>
                {detail.messagesCount !== undefined && (
                  <div>
                    <dt className="text-[var(--color-muted)]">Total Pesan</dt>
                    <dd className="mt-0.5 text-sm font-bold text-[var(--color-teal-dark)]">
                      {formatCount(detail.messagesCount)}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-[var(--color-muted)]">Tanggal Bergabung</dt>
                  <dd className="mt-0.5 font-bold text-[var(--color-ink)]">
                    {formatJoinedDate(detail.joinedAt)}
                  </dd>
                </div>
                {detail.lastActiveAt && (
                  <div>
                    <dt className="text-[var(--color-muted)]">Terakhir Aktif</dt>
                    <dd className="mt-0.5 font-bold text-[var(--color-ink)]">
                      {formatJoinedDate(detail.lastActiveAt)}
                    </dd>
                  </div>
                )}
              </dl>

              {detail.bio && (
                <div className="border-t border-[var(--color-border-subtle)] pt-3">
                  <p className="font-mono text-xs text-[var(--color-muted)]">Bio</p>
                  <p className="mt-1 font-mono text-xs text-[var(--color-ink)]">
                    {detail.bio}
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
