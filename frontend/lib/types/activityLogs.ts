export interface AdminActivityLog {
  id: string;
  activity: string;
  description: string | null;
  actorUsername: string;
  actorRole: string | null;
  target: string | null;
  occurredAt: string;
  ipAddress: string | null;
}

export interface ActivityLogsPagination {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
}

export interface ActivityLogsListResponse {
  items: AdminActivityLog[];
  pagination: ActivityLogsPagination;
}

export interface GetActivityLogsParams {
  search?: string;
  page?: number;
  perPage?: number;
  signal?: AbortSignal;
}
