
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AdminIcon, type AdminIconName } from "./Icons";
import {
  Burst2026Sticker,
  CornerStickyNote,
  HangingNotesDecoration,
  OrangeFishSticker,
  PurpleStarSticker,
} from "./Decorations";
import { LogoutConfirmModal } from "./LogoutConfirmModal";
import {
  getCachedAdmin,
  getCurrentAdmin,
} from "@/lib/services/auth";
import type { AdminProfile } from "@/lib/types/auth";

interface NavItem {
  label: string;
  href: string;
  icon: AdminIconName;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: "dashboard" },
  { label: "Users", href: "/users", icon: "users" },
  { label: "NGL Management", href: "/ngl", icon: "ngl" },
  { label: "Messages", href: "/messages", icon: "messages" },
  { label: "Premium Orders", href: "/premium-orders", icon: "crown" },
  { label: "Activity Log", href: "/activity-log", icon: "activity" },
  { label: "Settings", href: "/settings", icon: "settings" },
];

interface AdminShellProps {
  pageTitle: string;
  subtitle?: string;
  children: ReactNode;
}

export function AdminShell({
  pageTitle,
  subtitle,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [authStatus, setAuthStatus] = useState<
    "checking" | "authenticated" | "unauthenticated" | "error"
  >("checking");

  const [adminProfile, setAdminProfile] =
    useState<AdminProfile | null>(null);

  const [authRetry, setAuthRetry] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  // Check cache first before requesting the backend
  useEffect(() => {
    const cachedAdmin = getCachedAdmin();

    if (cachedAdmin) {
      setAdminProfile(cachedAdmin);
      setAuthStatus("authenticated");
      return;
    }

    const controller = new AbortController();

    const verifySession = async () => {
      try {
        setAuthStatus("checking");

        const profile = await getCurrentAdmin(controller.signal);

        if (controller.signal.aborted) return;

        if (!profile) {
          setAdminProfile(null);
          setAuthStatus("unauthenticated");
          router.replace("/login");
          return;
        }

        setAdminProfile(profile);
        setAuthStatus("authenticated");
      } catch {
        if (controller.signal.aborted) return;

        setAuthStatus("error");
      }
    };

    void verifySession();

    return () => controller.abort();
  }, [router, authRetry]);

  // Mobile drawer behavior
  useEffect(() => {
    if (!drawerOpen) {
      if (wasOpenRef.current) {
        menuButtonRef.current?.focus();
      }

      wasOpenRef.current = false;
      return;
    }

    wasOpenRef.current = true;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  // Authentication error state
  if (authStatus === "error") {
    return (
      <div className="bg-admin-grid flex min-h-dvh w-full items-center justify-center px-6">
        <div className="admin-card flex flex-col items-center gap-4 px-6 py-5 text-center">
          <p className="font-mono text-sm font-bold text-[var(--color-danger)]">
            Gagal memeriksa sesi admin.
          </p>

          <button
            type="button"
            onClick={() => {
              setAuthStatus("checking");
              setAuthRetry((previous) => previous + 1);
            }}
            className="rounded-full bg-[var(--color-purple)] px-5 py-2 font-sans text-sm font-bold text-white"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  // Authentication loading state
  if (authStatus !== "authenticated") {
    return (
      <div
        aria-busy="true"
        aria-label="Memeriksa sesi admin"
        className="bg-admin-grid flex min-h-dvh w-full items-center justify-center px-6"
      >
        <div className="admin-card flex items-center gap-3 px-6 py-4">
          <span
            aria-hidden="true"
            className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--color-purple)] border-t-transparent"
          />

          <p className="font-mono text-xs font-bold text-[var(--color-teal-dark)] sm:text-sm">
            {authStatus === "unauthenticated"
              ? "Mengalihkan ke halaman login..."
              : "Memeriksa sesi admin..."}
          </p>
        </div>
      </div>
    );
  }

  const adminName = adminProfile?.name ?? "Admin";
  const adminInitial = adminName.trim().charAt(0).toUpperCase() || "A";

  const renderNavLinks = (isMobileDrawer: boolean) => (
    <nav aria-label="Navigasi utama admin" className="flex flex-col gap-2">
      {NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-label={item.label}
            aria-current={isActive ? "page" : undefined}
            onClick={() => {
              if (isMobileDrawer) setDrawerOpen(false);
            }}
            className={[
              "group flex min-h-[42px] items-center gap-2.5 rounded-full px-3 py-2 font-sans text-sm font-semibold transition-colors",
              "md:justify-center md:px-2 lg:justify-start lg:px-3",
              isMobileDrawer ? "!justify-start !px-3.5" : "",
              isActive
                ? "bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] text-[var(--color-white)] shadow-[0_4px_0_rgba(14,74,94,0.45)] ring-1 ring-[var(--color-white)]/80"
                : "text-[#D4EFFB] hover:bg-white/10 hover:text-[var(--color-white)]",
            ].join(" ")}
          >
            <AdminIcon name={item.icon} size={18} className="shrink-0" />

            <span
              className={
                isMobileDrawer
                  ? "truncate"
                  : "truncate md:hidden lg:inline"
              }
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );

  const renderLogoutButton = (isMobileDrawer: boolean) => (
    <button
      type="button"
      aria-label="Logout"
      onClick={() => {
        if (isMobileDrawer) setDrawerOpen(false);
        setLogoutModalOpen(true);
      }}
      className={[
        "flex min-h-[42px] w-full -rotate-2 items-center justify-center gap-2 rounded-full border border-[var(--color-white)]/90",
        "bg-gradient-to-r from-[var(--color-orange)] to-[var(--color-pink)] px-3 py-2 font-sans text-sm font-bold text-[var(--color-white)]",
        "shadow-[0_4px_0_rgba(14,74,94,0.5)] transition-transform hover:-translate-y-0.5",
        "md:px-2 lg:px-3",
      ].join(" ")}
    >
      <AdminIcon name="logout" size={17} className="shrink-0" />

      <span className={isMobileDrawer ? "" : "md:hidden lg:inline"}>
        Logout
      </span>
    </button>
  );

  return (
    <div className="bg-admin-grid relative min-h-dvh w-full">
      {/* Desktop & Tablet Fixed Sidebar */}
      <aside
        aria-label="Sidebar admin"
        className="bg-sidebar-grid fixed inset-y-0 left-0 z-30 hidden flex-col justify-between px-2.5 py-6 md:flex md:w-[72px] lg:w-[170px] lg:px-3"
      >
        <div>
          <Link
            href="/dashboard"
            className="mb-7 flex items-center justify-center font-sans text-xl font-bold tracking-tight text-[var(--color-white)] lg:justify-start lg:px-1.5"
          >
            <span className="md:hidden lg:inline">
              solvzie
              <span className="text-[var(--color-pink)]">.</span>
              fess
            </span>

            <span className="hidden md:inline lg:hidden" aria-hidden="true">
              s<span className="text-[var(--color-pink)]">.</span>f
            </span>
          </Link>

          {renderNavLinks(false)}
        </div>

        <div className="relative flex flex-col gap-4">
          <div
            aria-hidden="true"
            className="pointer-events-none hidden flex-col items-start gap-1 px-1 lg:flex"
          >
            <PurpleStarSticker className="h-9 w-9 -rotate-12 self-start" />
            <OrangeFishSticker className="h-10 w-16 -rotate-6 self-end" />
          </div>

          {renderLogoutButton(false)}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
        >
          <div
            className="fixed inset-0 bg-[#072632]/75"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />

          <div className="bg-sidebar-grid relative z-10 flex h-full w-64 max-w-[80vw] flex-col justify-between px-4 py-5 shadow-2xl">
            <div>
              <div className="mb-6 flex items-center justify-between">
                <Link
                  href="/dashboard"
                  onClick={() => setDrawerOpen(false)}
                  className="font-sans text-xl font-bold tracking-tight text-[var(--color-white)]"
                >
                  solvzie<span className="text-[var(--color-pink)]">.</span>fess
                </Link>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Tutup menu navigasi"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-white)] hover:bg-white/15"
                >
                  <AdminIcon name="close" size={20} />
                </button>
              </div>

              {renderNavLinks(true)}
            </div>

            <div className="pt-4">{renderLogoutButton(true)}</div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="relative min-h-dvh md:pl-[72px] lg:pl-[170px]">
        <div className="relative mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col px-4 pb-10 pt-5 sm:px-6 lg:px-8 lg:pt-7">
          {/* Header Decorations */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 hidden overflow-hidden lg:block"
          >
            <HangingNotesDecoration className="mx-auto h-14 w-44" />

            <div className="absolute right-[24%] top-4 flex items-center gap-1">
              <Burst2026Sticker className="h-14 w-16 rotate-6" />
              <PurpleStarSticker className="mt-4 h-8 w-8 -rotate-12" />
            </div>
          </div>

          {/* Page Header */}
          <header className="relative z-10 mb-6 flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Buka menu navigasi"
                aria-expanded={drawerOpen}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-[var(--color-sidebar)] text-[var(--color-white)] hover:bg-white/15 md:hidden"
              >
                <AdminIcon name="menu" size={22} />
              </button>

              <div>
                <h1 className="admin-pill-title -rotate-3 bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-4 py-1 text-lg sm:px-5 sm:text-2xl">
                  {pageTitle}
                </h1>

                {subtitle && (
                  <p className="mt-2 font-mono text-xs text-[var(--color-white)]/90 sm:text-sm">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                aria-label="Notifikasi"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--color-white)] transition-colors hover:bg-white/15"
              >
                <AdminIcon name="bell" size={20} />
              </button>

              <div className="flex items-center gap-2.5">
                <div
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--color-white)] bg-gradient-to-br from-[var(--color-purple)] to-[var(--color-pink)] font-sans text-sm font-bold text-[var(--color-white)] shadow-sm"
                >
                  {adminInitial}
                </div>

                <span className="font-mono text-xs font-bold text-[var(--color-white)] sm:text-sm">
                  {adminName}
                </span>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="relative z-10 flex-1">{children}</main>

          {/* Decorative Sticky Note */}
          <CornerStickyNote className="pointer-events-none fixed bottom-4 right-4 z-10 hidden h-10 w-10 rotate-12 lg:block" />
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {logoutModalOpen && (
        <LogoutConfirmModal
          onCancel={() => setLogoutModalOpen(false)}
          onSuccess={() => {
            setLogoutModalOpen(false);
            router.replace("/login");
          }}
        />
      )}
    </div>
  );
}
