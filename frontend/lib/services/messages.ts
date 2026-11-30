import type {
  AdminMessage,
  AdminMessageDetail,
  GetMessagesParams,
  MessageReportInfo,
  MessagesListResponse,
  MessagesPagination,
} from "@/lib/types/messages";
import {
  buildApiUrl,
  getAuthHeaders,
  isRecord,
  parseApiErrorMessage,
  readNumber,
  readOptionalString,
  readString,
} from "@/lib/utils/api";

function normalizeReportInfo(raw: Record<string, unknown>): MessageReportInfo {
  const reportObj = isRecord(raw.report) ? raw.report : null;

  const reportCount = readNumber(
    reportObj ?? raw,
    ["report_count", "reportCount", "reports_count", "reportsCount", "count"],
    0,
  );

  const explicitFlag =
    typeof raw.is_reported === "boolean"
      ? raw.is_reported
      : typeof raw.isReported === "boolean"
        ? raw.isReported
        : typeof reportObj?.is_reported === "boolean"
          ? reportObj.is_reported
          : typeof reportObj?.isReported === "boolean"
            ? reportObj.isReported
            : undefined;

  const rawReportStatus = readOptionalString(reportObj ?? raw, [
    "report_status",
    "reportStatus",
    "status",
  ]);

  const statusLower = rawReportStatus?.toLowerCase().trim() ?? "";
  const isReported =
    explicitFlag ??
    (reportCount > 0 ||
      statusLower === "reported" ||
      statusLower === "dilaporkan" ||
      statusLower === "flagged" ||
      statusLower === "pending");

  const reasons: string[] = [];
  const rawReasons = reportObj?.reasons ?? raw.report_reasons ?? raw.reasons;
  if (Array.isArray(rawReasons)) {
    for (const item of rawReasons) {
      if (typeof item === "string" && item.trim()) {
        reasons.push(item.trim());
      } else if (isRecord(item)) {
        const reasonText = readOptionalString(item, ["reason", "label", "message"]);
        if (reasonText) reasons.push(reasonText);
      }
    }
  }

  const latestReason =
    readOptionalString(reportObj ?? raw, [
      "report_reason",
      "reportReason",
      "reason",
      "latest_reason",
      "latestReason",
    ]) ?? (reasons[0] ?? null);

  if (latestReason && !reasons.includes(latestReason)) {
    reasons.unshift(latestReason);
  }

  const reportedAt = readOptionalString(reportObj ?? raw, [
    "reported_at",
    "reportedAt",
  ]);

  const statusLabel = isReported ? "Dilaporkan" : "Normal";

  return {
    isReported,
    reportCount: isReported ? Math.max(1, reportCount) : 0,
    statusLabel,
    reasons,
    latestReason,
    reportedAt,
  };
}

function extractNglTitle(raw: Record<string, unknown>): string {
  if (isRecord(raw.ngl)) {
    const nested = readString(raw.ngl, ["title", "name", "ngl_name", "question"]);
    if (nested) return nested;
  }
  return readString(
    raw,
    ["ngl_title", "nglTitle", "ngl_name", "nglName", "title"],
    "-",
  );
}

function extractNglId(raw: Record<string, unknown>): string | null {
  if (isRecord(raw.ngl)) {
    const nested = readOptionalString(raw.ngl, ["id", "ngl_id", "uuid"]);
    if (nested) return nested;
  }
  return readOptionalString(raw, ["ngl_id", "nglId"]);
}

function extractOwnerUsername(raw: Record<string, unknown>): string {
  if (isRecord(raw.ngl) && isRecord(raw.ngl.owner)) {
    const nested = readString(raw.ngl.owner, ["username", "name"]);
    if (nested) return nested;
  }
  if (isRecord(raw.ngl) && isRecord(raw.ngl.user)) {
    const nested = readString(raw.ngl.user, ["username", "name"]);
    if (nested) return nested;
  }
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
    ["owner_username", "ownerUsername", "ngl_owner", "username"],
    "-",
  );
}

function normalizeMessage(raw: unknown): AdminMessage {
  if (!isRecord(raw)) {
    throw new Error("Format data message dari server tidak valid.");
  }
  return {
    id: readString(raw, ["id", "message_id", "uuid"]),
    content: readString(
      raw,
      ["content", "message", "body", "text"],
      "-",
    ),
    nglId: extractNglId(raw),
    nglTitle: extractNglTitle(raw),
    ownerUsername: extractOwnerUsername(raw),
    receivedAt: readString(
      raw,
      ["received_at", "receivedAt", "created_at", "createdAt"],
      "",
    ),
    report: normalizeReportInfo(raw),
  };
}

function normalizeMessageDetail(raw: unknown): AdminMessageDetail {
  const base = normalizeMessage(raw);
  const record = isRecord(raw) ? raw : {};
  const nglType = isRecord(record.ngl)
    ? readOptionalString(record.ngl, ["type", "ngl_type", "nglType"])
    : readOptionalString(record, ["ngl_type", "nglType"]);

  return {
    ...base,
    senderHint: readOptionalString(record, ["sender_hint", "senderHint", "ip_address"]),
    nglType,
  };
}

function normalizePagination(
  payload: Record<string, unknown>,
  itemCount: number,
  requestedPage: number,
  requestedPerPage: number,
): MessagesPagination {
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

export async function getAdminMessages(
  params: GetMessagesParams = {},
): Promise<MessagesListResponse> {
  const page = params.page ?? 1;
  const perPage = params.perPage ?? 10;

  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("per_page", String(perPage));

  if (params.search && params.search.trim().length > 0) {
    query.set("search", params.search.trim());
  }
  if (params.nglId && params.nglId !== "all") {
    query.set("ngl_id", params.nglId);
  }
  if (params.reportFilter && params.reportFilter !== "all") {
    query.set("report_status", params.reportFilter);
  }

  let response: Response;
  try {
    response = await fetch(
      buildApiUrl(`/api/admin/messages?${query.toString()}`),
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
    const items = payload.map(normalizeMessage);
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
    throw new Error("Format respons daftar message tidak valid.");
  }

  const rawList = Array.isArray(payload.data)
    ? payload.data
    : Array.isArray(payload.messages)
      ? payload.messages
      : Array.isArray(payload.items)
        ? payload.items
        : [];

  const items = rawList.map(normalizeMessage);
  const pagination = normalizePagination(payload, items.length, page, perPage);

  return { items, pagination };
}

export async function getAdminMessageDetail(
  id: string,
  signal?: AbortSignal,
): Promise<AdminMessageDetail> {
  let response: Response;
  try {
    response = await fetch(
      buildApiUrl(`/api/admin/messages/${encodeURIComponent(id)}`),
      {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
        signal,
      },
    );
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new Error(
      "Tidak dapat terhubung ke server API. Periksa koneksi atau status backend.",
    );
  }

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (isRecord(payload) && "data" in payload && isRecord(payload.data)) {
    return normalizeMessageDetail(payload.data);
  }
  return normalizeMessageDetail(payload);
}
