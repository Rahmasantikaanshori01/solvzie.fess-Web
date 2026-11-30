import type {
  ActivityPoint,
  ChartRange,
  DashboardPeriod,
  DashboardSummary,
  RecentActivityItem,
} from "@/lib/types/dashboard";

const THIS_MONTH_SERIES: ActivityPoint[] = [
  { label: "Jan", value: 1000 },
  { label: "Jan (Mid)", value: 18000 },
  { label: "Feb", value: 33000 },
  { label: "Feb (Mid)", value: 36000 },
  { label: "Mar", value: 54000 },
  { label: "Mar (Mid)", value: 54000 },
  { label: "Apr", value: 35000 },
  { label: "Apr (Mid)", value: 51000 },
  { label: "Mei", value: 62000 },
  { label: "Mei (Mid)", value: 60000 },
  { label: "Jun", value: 78000 },
];

const THIS_YEAR_SERIES: ActivityPoint[] = [
  { label: "Jan", value: 12000 },
  { label: "Jan (Mid)", value: 21000 },
  { label: "Feb", value: 29000 },
  { label: "Feb (Mid)", value: 41000 },
  { label: "Mar", value: 48000 },
  { label: "Mar (Mid)", value: 59000 },
  { label: "Apr", value: 63000 },
  { label: "Apr (Mid)", value: 57000 },
  { label: "Mei", value: 68000 },
  { label: "Mei (Mid)", value: 72000 },
  { label: "Jun", value: 75000 },
];

const RECENT_ACTIVITIES: RecentActivityItem[] = [
  {
    id: "act-1",
    type: "message",
    title: "New message received",
    timeLabel: "2 min ago",
  },
  {
    id: "act-2",
    type: "ngl",
    title: "New NGL created",
    timeLabel: "5 min ago",
  },
  {
    id: "act-3",
    type: "user",
    title: "User registered",
    timeLabel: "10 min ago",
  },
];

const PERIOD_METRICS: Record<
  DashboardPeriod,
  Pick<
    DashboardSummary,
    "totalUsers" | "totalNgl" | "totalMessages" | "trend"
  >
> = {
  "7d": {
    totalUsers: 12540,
    totalNgl: 8732,
    totalMessages: 125670,
    trend: {
      users: 12,
      ngl: 8,
      messages: 45,
    },
  },
  "30d": {
    totalUsers: 18420,
    totalNgl: 14290,
    totalMessages: 312450,
    trend: {
      users: 24,
      ngl: -3,
      messages: 38,
    },
  },
};

const SERIES_BY_RANGE: Record<ChartRange, ActivityPoint[]> = {
  this_month: THIS_MONTH_SERIES,
  this_year: THIS_YEAR_SERIES,
};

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
): Promise<DashboardSummary> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const metrics = PERIOD_METRICS[period];
  const activitySeries = SERIES_BY_RANGE[chartRange];

  return {
    ...metrics,
    activitySeries: activitySeries.map((point) => ({ ...point })),
    recentActivities: RECENT_ACTIVITIES.map((item) => ({ ...item })),
  };
}
