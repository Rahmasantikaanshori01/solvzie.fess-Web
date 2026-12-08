import type {
  ActivityPoint,
  ActivityType,
  ChartRange,
  DashboardPeriod,
  DashboardSummary,
  RecentActivityItem,
} from "@/lib/types/dashboard";
import {
  buildApiUrl,
  getAuthHeaders,
  isRecord,
  parseApiErrorMessage,
  readNumber,
  readString,
} from "@/lib/utils/api";

function normalizeActivityType(value: unknown): ActivityType {
  if (typeof value === "string") {
    const normalized = value.toLowerCase().trim();
    if (normalized === "user" || normalized === "ngl" || normalized === "message") {
      return normalized;
    }
  }
  return "user";
}

function normalizeActivitySeries(rawSeries: unknown): ActivityPoint[] {
  if (!Array.isArray(rawSeries)) return [];

  return rawSeries
    .filter(isRecord)
    .map((point) => ({
      label: readString(point, ["label", "name"], "-"),
      value: Math.max(0, readNumber(point, ["value", "count", "total"], 0)),
    }));
}

function normalizeRecentActivities(rawList: unknown): RecentActivityItem[] {
  if (!Array.isArray(rawList)) return [];

  return rawList
    .filter(isRecord)
    .map((item, index) => ({
      id: readString(item, ["id"], `activity-${index}`),
      type: normalizeActivityType(item.type),
      title: readString(item, ["title", "activity"], "-"),
      timeLabel: readString(item, ["time_label", "timeLabel"], "-"),
    }));
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function formatCompactK(value: number): string {
  if (value === 0) return "0";
  if (value >= 1000) {
    const k = value / 1000;
    return Number.isInteger(k) ? `${k}K` : `${k.toFixed(1)}K`;
  }
  return String(value);
}

export async function getDashboardSummary(
  period: DashboardPeriod,
  chartRange: ChartRange = "this_month",
  signal?: AbortSignal,
): Promise<DashboardSummary> {
  const query = new URLSearchParams({
    period,
    chart_range: chartRange,
  });

  let response: Response;
  try {
    response = await fetch(
      buildApiUrl(`/api/admin/dashboard?${query.toString()}`),
      {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
        signal,
      },
    );
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new Error(
      "Tidak dapat terhubung ke server API. Periksa koneksi atau status backend.",
    );
  }

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload)) {
    throw new Error("Format respons dashboard tidak valid.");
  }

  const data = isRecord(payload.data) ? payload.data : payload;
  const rawTrend = isRecord(data.trend) ? data.trend : {};

  return {
    totalUsers: readNumber(data, ["total_users", "totalUsers"], 0),
    totalNgl: readNumber(data, ["total_ngl", "totalNgl"], 0),
    totalMessages: readNumber(data, ["total_messages", "totalMessages"], 0),
    trend: {
      users: readNumber(rawTrend, ["users"], 0),
      ngl: readNumber(rawTrend, ["ngl"], 0),
      messages: readNumber(rawTrend, ["messages"], 0),
    },
    activitySeries: normalizeActivitySeries(
      data.activity_series ?? data.activitySeries,
    ),
    recentActivities: normalizeRecentActivities(
      data.recent_activities ?? data.recentActivities,
    ),
  };
}
