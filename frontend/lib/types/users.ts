export type UserStatus = "active" | "inactive";

export type UserStatusFilter = "all" | UserStatus;

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  avatarUrl: string | null;
  status: UserStatus;
  nglCount: number;
  joinedAt: string;
}

export interface AdminUserDetail extends AdminUser {
  messagesCount?: number;
  lastActiveAt?: string | null;
  bio?: string | null;
}

export interface UsersPagination {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
}

export interface UsersListResponse {
  items: AdminUser[];
  pagination: UsersPagination;
}

export interface GetUsersParams {
  search?: string;
  status?: UserStatusFilter;
  page?: number;
  perPage?: number;
  signal?: AbortSignal;
}
