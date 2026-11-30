export type NglStatus = "active" | "inactive";

export type NglStatusFilter = "all" | NglStatus;

export type NglType = "songfess" | "menfess";

export type NglTypeFilter = "all" | NglType;

export interface AdminNgl {
  id: string;
  title: string;
  ownerUsername: string;
  type: NglType;
  status: NglStatus;
  messagesCount: number;
  createdAt: string;
}

export interface AdminNglDetail extends AdminNgl {
  description?: string | null;
  slug?: string | null;
  ownerEmail?: string | null;
}

export interface NglsPagination {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
}

export interface NglsListResponse {
  items: AdminNgl[];
  pagination: NglsPagination;
}

export interface GetNglsParams {
  search?: string;
  status?: NglStatusFilter;
  type?: NglTypeFilter;
  page?: number;
  perPage?: number;
  signal?: AbortSignal;
}
