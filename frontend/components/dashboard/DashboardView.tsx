"use client";

import { useCallback, useEffect, useState } from "react";
import { AdminIcon } from "@/components/admin/Icons";
import { StatCard } from "@/components/dashboard/StatCard";
import { ActivityChart } from "@/components/dashboard/ActivityChart";
import { RecentActivityCard } from "@/components/dashboard/RecentActivityCard";
import { getDashboardSummary } from "@/lib/services/dashboard";
import type {
  ChartRange,
  DashboardPeriod,
  DashboardSummary,
} from "@/lib/types/dashboard";

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat data dashboard" className="space-y-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {[0, 1, 2].map((idx) => (
          <div key={idx} className="admin-card p-4 sm:p-5">
            <div className="mb-3 h-10 w-10 animate-pulse rounded-full bg-purple-100" />
            <div className="admin-card-dashed space-y-2.5 px-3.5 py-3">
              <div className="h-8 w-28 animate-pulse rounded-lg bg-purple-100" />
              <div className="flex justify-between">
                <div className="h-4 w-24 animate-pulse rounded bg-purple-50" />
                <div className="h-4 w-12 animate-pulse rounded bg-purple-50" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.63fr_1fr]">
        <div className="admin-card p-5 pt-7">
          <div className="mb-3 flex justify-between">
            <div className="h-7 w-40 animate-pulse rounded-full bg-purple-100" />
            <div className="h-9 w-28 animate-pulse rounded-full bg-purple-50" />
          </div>
          <div className="admin-card-dashed h-[220px] animate-pulse bg-purple-50/40" />
        </div>
        <div className="admin-card p-5 pt-7">
          <div className="mb-3 flex justify-between">
            <div className="h-7 w-36 animate-pulse rounded-full bg-purple-100" />
            <div className="h-6 w-20 animate-pulse rounded bg-purple-50" />
          </div>
          <div className="admin-card-dashed space-y-4 p-4">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <div className="h-9 w-9 animate-pulse rounded-full bg-purple-100" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-purple-100" />
                  <div className="h-3 w-1/3 animate-pulse rounded bg-purple-50" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardView() {
  const [period, setPeriod] = useState<DashboardPeriod>("7d");
  const [chartRange, setChartRange] = useState<ChartRange>("this_month");
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const result = await getDashboardSummary(period, chartRange);
      setSummary(result);
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, [period, chartRange]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      setIsLoading(true);
      setHasError(false);
      try {
        const result = await getDashboardSummary(period, chartRange);
        if (active) {
          setSummary(result);
        }
      } catch {
        if (active) {
          setHasError(true);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    void run();
    return () => {
      active = false;
    };
  }, [period, chartRange]);

  return (
    <div className="space-y-5">
      {/* Period filter aligned right */}
      <div className="flex justify-end">
        <div className="relative inline-flex items-center">
          <AdminIcon
            name="calendar"
            size={16}
            className="pointer-events-none absolute left-3.5 text-[var(--color-teal-dark)]"
          />
          <select
            aria-label="Periode statistik"
            value={period}
            onChange={(e) => setPeriod(e.target.value as DashboardPeriod)}
            className="min-h-[40px] appearance-none rounded-full border-2 border-[var(--color-white)] bg-[var(--color-white)] py-1.5 pl-9 pr-9 font-mono text-xs font-bold text-[var(--color-ink)] shadow-[0_3px_0_rgba(14,74,94,0.3)] transition-colors hover:border-[var(--color-yellow)]"
          >
            <option value="7d">7 Hari Terakhir</option>
            <option value="30d">30 Hari Terakhir</option>
          </select>
          <AdminIcon
            name="chevronDown"
            size={14}
            className="pointer-events-none absolute right-3.5 text-[var(--color-muted)]"
          />
        </div>
      </div>

      {isLoading ? (
        <DashboardSkeleton />
      ) : hasError || !summary ? (
        <section
          role="alert"
          className="admin-card mx-auto max-w-md p-6 text-center"
        >
          <div className="admin-card-dashed p-6">
            <p className="font-sans text-lg font-bold text-[var(--color-ink)]">
              Gagal memuat data
            </p>
            <p className="mt-1 font-mono text-xs text-[var(--color-muted)]">
              Terjadi kendala saat mengambil ringkasan dashboard.
            </p>
            <button
              type="button"
              onClick={() => void loadData()}
              className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-full bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-5 py-2 font-sans text-sm font-bold text-[var(--color-white)] shadow-[0_3px_0_rgba(14,74,94,0.35)] hover:opacity-95"
            >
              Coba lagi
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Stat cards row */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <StatCard
              label="Total Users"
              value={summary.totalUsers}
              trend={summary.trend.users}
              icon="users"
              accent="green"
              showStarSticker
            />
            <StatCard
              label="Total NGL"
              value={summary.totalNgl}
              trend={summary.trend.ngl}
              icon="ngl"
              accent="purple"
            />
            <StatCard
              label="Total Messages"
              value={summary.totalMessages}
              trend={summary.trend.messages}
              icon="messages"
              accent="orange"
            />
          </div>

          {/* Bottom row: ~62% chart, ~38% recent activity */}
          <div className="grid grid-cols-1 gap-5 pt-2 lg:grid-cols-[1.63fr_1fr]">
            <ActivityChart
              data={summary.activitySeries}
              chartRange={chartRange}
              onChartRangeChange={setChartRange}
            />
            <RecentActivityCard activities={summary.recentActivities} />
          </div>
        </>
      )}
    </div>
  );
}
