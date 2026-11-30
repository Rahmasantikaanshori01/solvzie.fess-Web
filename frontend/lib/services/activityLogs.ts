import type {
  ActivityLogsListResponse,
  ActivityLogsPagination,
  AdminActivityLog,
  GetActivityLogsParams,
} from "@/lib/types/activityLogs";
import {
  buildApiUrl,
  getAuthHeaders,
  isRecord,
  parseApiErrorMessage,
  readNumber,
  readOptionalString,
  readString,
} from "@/lib/utils/api";

function extractActorUsername(raw: Record<string, unknown>): string {
  if (isRecord(raw.user)) {
    const nested = readString(raw.user, ["username", "name"]);
    if (nested) return nested;
  }
  if (isRecord(raw.actor)) {
    const nested = readString(raw.actor, ["username", "name"]);
    if (nested) return nested;
  }
  if (isRecord(raw.causer)) {
    const nested = readString(raw.causer, ["username", "name"]);
    if (nested) return nested;
  }
  return readString(
    raw,
    ["actor_username", "actorUsername", "username", "user_name", "actor_name"],
    "-",
  );
}

function extractActorRole(raw: Record<string, unknown>): string | null {
  if (isRecord(raw.user)) {
    const nested = readOptionalString(raw.user, ["role", "category"]);
    if (nested) return nested;
  }
  if (isRecord(raw.actor)) {
    const nested = readOptionalString(raw.actor, ["role", "category"]);
    if (nested) return nested;
  }
  return readOptionalString(raw, [
    "actor_role",
    "actorRole",
    "role",
    "category",
  ]);
}

function normalizeActivityLog(raw: unknown): AdminActivityLog {
  if (!isRecord(raw)) {
    throw new Error("Format data Activity Log dari server tidak valid.");
  }

  return {
    id: readString(raw, ["id", "log_id", "uuid"]),
    activity: readString(
      raw,
      ["activity", "action", "event", "type", "title"],
      "-",
    ),
    description: readOptionalString(raw, ["description", "detail", "details"]),
    actorUsername: extractActorUsername(raw),
    actorRole: extractActorRole(raw),
    target: readOptionalString(raw, [
      "target",
      "subject",
      "subject_type",
      "resource",
    ]),
    occurredAt: readString(
      raw,
      ["occurred_at", "occurredAt", "created_at", "createdAt", "timestamp"],
      "",
    ),
    ipAddress: readOptionalString(raw, ["ip_address", "ipAddress", "ip"]),
  };
}

function normalizePagination(
  payload: Record<string, unknown>,
  itemCount: number,
  requestedPage: number,
  requestedPerPage: number,
): ActivityLogsPagination {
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

export async function getAdminActivityLogs(
  params: GetActivityLogsParams = {},
): Promise<ActivityLogsListResponse> {
  const page = params.page ?? 1;
  const perPage = params.perPage ?? 10;

  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("per_page", String(perPage));

  if (params.search && params.search.trim().length > 0) {
    query.set("search", params.search.trim());
  }

  let response: Response;
  try {
    response = await fetch(
      buildApiUrl(`/api/admin/activity-logs?${query.toString()}`),
      {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
        signal: params.signal,
      },
    );
  } catch (err) {
    if (params.signal?.aborted) throw err;
    throw new Error(
      "Tidak dapat terhubung ke server API. Periksa koneksi atau status backend.",
    );
  }

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (Array.isArray(payload)) {
    const items = payload.map(normalizeActivityLog);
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
    throw new Error("Format respons daftar Activity Log tidak valid.");
  }

  const rawList = Array.isArray(payload.data)
    ? payload.data
    : Array.isArray(payload.logs)
      ? payload.logs
      : Array.isArray(payload.activity_logs)
        ? payload.activity_logs
        : Array.isArray(payload.items)
          ? payload.items
          : [];

  const items = rawList.map(normalizeActivityLog);
  const pagination = normalizePagination(payload, items.length, page, perPage);

  return { items, pagination };
}
