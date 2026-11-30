export type MessageReportFilter = "all" | "reported" | "unreported";

export interface MessageReportInfo {
  isReported: boolean;
  reportCount: number;
  statusLabel: string;
  reasons: string[];
  latestReason: string | null;
  reportedAt: string | null;
}

export interface AdminMessage {
  id: string;
  content: string;
  nglId: string | null;
  nglTitle: string;
  ownerUsername: string;
  receivedAt: string;
  report: MessageReportInfo;
}

export interface AdminMessageDetail extends AdminMessage {
  senderHint?: string | null;
  nglType?: string | null;
}

export interface MessagesPagination {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
}

export interface MessagesListResponse {
  items: AdminMessage[];
  pagination: MessagesPagination;
}

export interface GetMessagesParams {
  search?: string;
  nglId?: string;
  reportFilter?: MessageReportFilter;
  page?: number;
  perPage?: number;
  signal?: AbortSignal;
}
