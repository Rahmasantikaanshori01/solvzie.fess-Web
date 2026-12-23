import type {
  AdminUser,
  AdminUserDetail,
  GetUsersParams,
  UserStatus,
  UsersListResponse,
  UsersPagination,
} from "@/lib/types/users";
import { getCsrfToken, setCachedAdmin } from "@/lib/services/auth";
import { getAuthHeaders } from "@/lib/utils/api";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

function buildUrl(path: string): string {
  return `${API_BASE}${path}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(
  obj: Record<string, unknown>,
  keys: string[],
  fallback = "",
): string {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "string" && val.trim().length > 0) return val;
    if (typeof val === "number") return String(val);
  }
  return fallback;
}

function readOptionalString(
  obj: Record<string, unknown>,
  keys: string[],
): string | null {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "string" && val.trim().length > 0) return val;
  }
  return null;
}

function readNumber(
  obj: Record<string, unknown>,
  keys: string[],
  fallback = 0,
): number {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "number" && Number.isFinite(val)) return val;
    if (typeof val === "string" && val.trim() !== "") {
      const parsed = Number(val);
      if (Number.isFinite(parsed)) return parsed;
    }
  }
  return fallback;
}

function normalizeStatus(raw: Record<string, unknown>): UserStatus {
  const statusVal = raw.status;
  if (typeof statusVal === "string") {
    const normalized = statusVal.toLowerCase().trim();
    if (normalized === "inactive" || normalized === "nonaktif" || normalized === "disabled") {
      return "inactive";
    }
    if (normalized === "active" || normalized === "aktif" || normalized === "enabled") {
      return "active";
    }
  }
  if (typeof raw.is_active === "boolean") {
    return raw.is_active ? "active" : "inactive";
  }
  if (typeof raw.isActive === "boolean") {
    return raw.isActive ? "active" : "inactive";
  }
  return "active";
}

function normalizeUser(raw: unknown): AdminUser {
  if (!isRecord(raw)) {
    throw new Error("Format data user dari server tidak valid.");
  }
  return {
    id: readString(raw, ["id", "user_id", "uuid"]),
    username: readString(raw, ["username", "name"], "-"),
    email: readString(raw, ["email"], "-"),
    avatarUrl: readOptionalString(raw, ["avatar_url", "avatarUrl", "avatar"]),
    status: normalizeStatus(raw),
    nglCount: readNumber(raw, ["ngl_count", "nglCount", "total_ngl", "totalNgl"], 0),
    joinedAt: readString(
      raw,
      ["joined_at", "joinedAt", "created_at", "createdAt"],
      "",
    ),
  };
}

function normalizeUserDetail(raw: unknown): AdminUserDetail {
  const base = normalizeUser(raw);
  const record = isRecord(raw) ? raw : {};
  const messagesCount = readNumber(
    record,
    ["messages_count", "messagesCount", "total_messages", "totalMessages"],
    -1,
  );
  return {
    ...base,
    messagesCount: messagesCount >= 0 ? messagesCount : undefined,
    lastActiveAt: readOptionalString(record, ["last_active_at", "lastActiveAt"]),
    bio: readOptionalString(record, ["bio", "description"]),
  };
}

function normalizePagination(
  payload: Record<string, unknown>,
  itemCount: number,
  requestedPage: number,
  requestedPerPage: number,
): UsersPagination {
  const metaSource = isRecord(payload.meta)
    ? payload.meta
    : isRecord(payload.pagination)
      ? payload.pagination
      : payload;

  const currentPage = Math.max(
    1,
    readNumber(metaSource, ["current_page", "currentPage", "page"], requestedPage),
  );
  const perPage = Math.max(
    1,
    readNumber(metaSource, ["per_page", "perPage", "limit"], requestedPerPage),
  );
  const total = Math.max(
    itemCount,
    readNumber(metaSource, ["total", "total_items", "totalItems"], itemCount),
  );
  const lastPage = Math.max(
    1,
    readNumber(
      metaSource,
      ["last_page", "lastPage", "total_pages", "totalPages"],
      Math.ceil(total / perPage),
    ),
  );

  return { currentPage, lastPage, perPage, total };
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (isRecord(body) && typeof body.message === "string" && body.message.trim()) {
      return body.message;
    }
  } catch {
    // Ignore non-JSON error responses
  }
  return `Permintaan gagal (${response.status} ${response.statusText || "Error"}).`;
}

export async function getAdminUsers(
  params: GetUsersParams = {},
): Promise<UsersListResponse> {
  const page = params.page ?? 1;
  const perPage = params.perPage ?? 10;

  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("per_page", String(perPage));

  if (params.search && params.search.trim().length > 0) {
    query.set("search", params.search.trim());
  }
  if (params.status && params.status !== "all") {
    query.set("status", params.status);
  }

  const response = await fetch(buildUrl(`/api/admin/users?${query.toString()}`), {
    method: "GET",
    headers: getAuthHeaders(),
    credentials: "include",
    signal: params.signal,
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (Array.isArray(payload)) {
    const items = payload.map(normalizeUser);
    return {
      items,
      pagination: {
        currentPage: page,
        lastPage: 1,
        perPage,
        total: items.length,
      },
    };
  }

  if (!isRecord(payload)) {
    throw new Error("Format respons daftar user tidak valid.");
  }

  const rawList = Array.isArray(payload.data)
    ? payload.data
    : Array.isArray(payload.users)
      ? payload.users
      : Array.isArray(payload.items)
        ? payload.items
        : [];

  const items = rawList.map(normalizeUser);
  const pagination = normalizePagination(payload, items.length, page, perPage);

  return { items, pagination };
}

export async function getAdminUserDetail(
  id: string,
  signal?: AbortSignal,
): Promise<AdminUserDetail> {
  const response = await fetch(
    buildUrl(`/api/admin/users/${encodeURIComponent(id)}`),
    {
      method: "GET",
      headers: getAuthHeaders(),
      credentials: "include",
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (isRecord(payload) && "data" in payload && isRecord(payload.data)) {
    return normalizeUserDetail(payload.data);
  }
  return normalizeUserDetail(payload);
}

export async function updateAdminUserStatus(
  id: string,
  status: UserStatus,
): Promise<AdminUser> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(
    buildUrl(`/api/admin/users/${encodeURIComponent(id)}/status`),
    {
      method: "PATCH",
      headers: getAuthHeaders({
        "Content-Type": "application/json",
        "X-CSRF-TOKEN": csrfToken,
      }),
      credentials: "include",
      body: JSON.stringify({ status }),
    },
  );

  if (response.status === 401) {
    setCachedAdmin(null);
    throw new Error("Sesi admin telah berakhir. Silakan login kembali.");
  }

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (isRecord(payload) && "data" in payload && isRecord(payload.data)) {
    return normalizeUser(payload.data);
  }
  return normalizeUser(payload);
}

export function formatJoinedDate(value: string): string {
  if (!value) return "-";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}
