export type PremiumOrderStatus = "pending" | "approved" | "rejected";
export type PremiumOrderStatusFilter = "all" | PremiumOrderStatus;
export type PremiumPlanCode = "WEEK" | "MONTH";
export type PremiumPaymentMethod = "bank" | "qris";

export interface PremiumOrderUser {
  id: string;
  username: string;
  email: string | null;
  status: string | null;
}

export interface PremiumOrderReviewer {
  id: string;
  username: string;
}

export interface AdminPremiumOrder {
  id: string;
  orderCode: string;
  planCode: PremiumPlanCode;
  amount: number;
  durationDays: number;
  paymentMethod: PremiumPaymentMethod;
  hasPaymentProof: boolean;
  paymentProofUrl: string | null;
  status: PremiumOrderStatus;
  rejectionReason: string | null;
  reviewedAt: string | null;
  activatedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  user: PremiumOrderUser | null;
  reviewedBy: PremiumOrderReviewer | null;
}

export interface PremiumOrdersPagination {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
}

export interface PremiumOrdersListResponse {
  items: AdminPremiumOrder[];
  pagination: PremiumOrdersPagination;
}

export interface PremiumOrdersSummary {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface GetPremiumOrdersParams {
  page?: number;
  perPage?: number;
  status?: PremiumOrderStatusFilter;
  search?: string;
  signal?: AbortSignal;
}
