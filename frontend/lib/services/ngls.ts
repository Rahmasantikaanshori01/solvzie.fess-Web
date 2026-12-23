import type {
  AdminNgl,
  AdminNglDetail,
  GetNglsParams,
  NglStatus,
  NglType,
  NglsListResponse,
  NglsPagination,
} from "@/lib/types/ngls";
import { getCsrfToken, setCachedAdmin } from "@/lib/services/auth";
import {
  buildApiUrl,
  getAuthHeaders,
  isRecord,
  parseApiErrorMessage,
  readNumber,
  readOptionalString,
  readString,
} from "@/lib/utils/api";

function normalizeStatus(raw: Record<string, unknown>): NglStatus {
  const statusVal = raw.status;
  if (typeof statusVal === "string") {
    const normalized = statusVal.toLowerCase().trim();
    if (
      normalized === "inactive" ||
      normalized === "nonaktif" ||
      normalized === "disabled"
    ) {
      return "inactive";
    }
    if (
      normalized === "active" ||
      normalized === "aktif" ||
      normalized === "enabled"
    ) {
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

function normalizeType(raw: Record<string, unknown>): NglType {
  const typeVal = raw.type ?? raw.ngl_type ?? raw.nglType ?? raw.category;
  if (typeof typeVal === "string") {
    const normalized = typeVal.toLowerCase().trim();
    if (normalized === "songfess" || normalized === "song") {
      return "songfess";
    }
    if (normalized === "menfess" || normalized === "text") {
      return "menfess";
    }
  }
  return "menfess";
}

function extractOwnerUsername(raw: Record<string, unknown>): string {
  if (isRecord(raw.owner)) {
    const nested = readString(raw.owner, ["username", "name"]);
    if (nested) return nested;
  }
  if (isRecord(raw.user)) {
    const nested = readString(raw.user, ["username", "name"]);
    if (nested) return nested;
  }
  return readString(
    raw,
    ["owner_username", "ownerUsername", "username", "creator_username"],
    "-",
  );
}

function normalizeNgl(raw: unknown): AdminNgl {
  if (!isRecord(raw)) {
    throw new Error("Format data NGL dari server tidak valid.");
  }
  return {
    id: readString(raw, ["id", "ngl_id", "uuid"]),
    title: readString(raw, ["title", "name", "ngl_name", "question"], "-"),
    ownerUsername: extractOwnerUsername(raw),
    type: normalizeType(raw),
    status: normalizeStatus(raw),
    messagesCount: readNumber(
      raw,
      ["messages_count", "messagesCount", "total_messages", "totalMessages"],
      0,
    ),
    createdAt: readString(raw, ["created_at", "createdAt"], ""),
  };
}

function normalizeNglDetail(raw: unknown): AdminNglDetail {
  const base = normalizeNgl(raw);
  const record = isRecord(raw) ? raw : {};
  const ownerEmail = isRecord(record.owner)
    ? readOptionalString(record.owner, ["email"])
    : isRecord(record.user)
      ? readOptionalString(record.user, ["email"])
      : readOptionalString(record, ["owner_email", "ownerEmail"]);

  return {
    ...base,
    description: readOptionalString(record, [
      "description",
      "prompt",
      "subtitle",
    ]),
    slug: readOptionalString(record, ["slug", "code", "share_code"]),
    ownerEmail,
  };
}

function normalizePagination(
  payload: Record<string, unknown>,
  itemCount: number,
  requestedPage: number,
  requestedPerPage: number,
): NglsPagination {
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

export async function getAdminNgls(
  params: GetNglsParams = {},
): Promise<NglsListResponse> {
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
  if (params.type && params.type !== "all") {
    query.set("type", params.type);
  }

  const response = await fetch(buildApiUrl(`/api/admin/ngls?${query.toString()}`), {
    method: "GET",
    headers: getAuthHeaders(),
    credentials: "include",
    signal: params.signal,
  });

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (Array.isArray(payload)) {
    const items = payload.map(normalizeNgl);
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
    throw new Error("Format respons daftar NGL tidak valid.");
  }

  const rawList = Array.isArray(payload.data)
    ? payload.data
    : Array.isArray(payload.ngls)
      ? payload.ngls
      : Array.isArray(payload.items)
        ? payload.items
        : [];

  const items = rawList.map(normalizeNgl);
  const pagination = normalizePagination(payload, items.length, page, perPage);

  return { items, pagination };
}

export async function getAdminNglDetail(
  id: string,
  signal?: AbortSignal,
): Promise<AdminNglDetail> {
  const response = await fetch(
    buildApiUrl(`/api/admin/ngls/${encodeURIComponent(id)}`),
    {
      method: "GET",
      headers: getAuthHeaders(),
      credentials: "include",
      signal,
    },
  );

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (isRecord(payload) && "data" in payload && isRecord(payload.data)) {
    return normalizeNglDetail(payload.data);
  }
  return normalizeNglDetail(payload);
}

export async function updateAdminNglStatus(
  id: string,
  status: NglStatus,
): Promise<AdminNgl> {
  const csrfToken = await getCsrfToken();

  const response = await fetch(
    buildApiUrl(`/api/admin/ngls/${encodeURIComponent(id)}/status`),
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
    throw new Error(await parseApiErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (isRecord(payload) && "data" in payload && isRecord(payload.data)) {
    return normalizeNgl(payload.data);
  }
  return normalizeNgl(payload);
}
