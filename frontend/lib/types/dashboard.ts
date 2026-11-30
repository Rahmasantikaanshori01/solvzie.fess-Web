export type DashboardPeriod = "7d" | "30d";

export type ChartRange = "this_month" | "this_year";

export type ActivityType = "message" | "ngl" | "user";

export interface ActivityPoint {
  label: string;
  value: number;
}

export interface RecentActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  timeLabel: string;
}

export interface DashboardSummary {
  totalUsers: number;
  totalNgl: number;
  totalMessages: number;
  trend: {
    users: number;
    ngl: number;
    messages: number;
  };
  activitySeries: ActivityPoint[];
  recentActivities: RecentActivityItem[];
}
