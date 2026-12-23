import { getCsrfToken, setCachedAdmin } from "@/lib/services/auth";
import type {
  AdminPremiumOrder,
  GetPremiumOrdersParams,
  PremiumOrderStatus,
  PremiumOrdersListResponse,
  PremiumOrdersPagination,
  PremiumOrdersSummary,
  PremiumPaymentMethod,
  PremiumPlanCode,
} from "@/lib/types/premiumOrders";
import {
  buildApiUrl,
  getAuthHeaders,
  isRecord,
  parseApiErrorMessage,
  readNumber,
  readOptionalString,
  readString,
} from "@/lib/utils/api";

function normalizeStatus(value: unknown): PremiumOrderStatus {
  if (typeof value === "string") {
    const normalized = value.toLowerCase().trim();
    if (normalized === "approved") return "approved";
    if (normalized === "rejected") return "rejected";
  }
  return "pending";
}

function normalizePlanCode(value: unknown): PremiumPlanCode {
  if (typeof value === "string" && value.toUpperCase().trim() === "MONTH") {
    return "MONTH";
  }
  return "WEEK";
}

function normalizePaymentMethod(value: unknown): PremiumPaymentMethod {
  if (typeof value === "string" && value.toLowerCase().trim() === "bank") {
    return "bank";
  }
  return "qris";
}

function normalizeOrder(raw: unknown): AdminPremiumOrder {
  if (!isRecord(raw)) {
    throw new Error("Format data order premium dari server tidak valid.");
  }

  const userObj = isRecord(raw.user) ? raw.user : null;
  const reviewerObj = isRecord(raw.reviewed_by) ? raw.reviewed_by : null;

  return {
    id: readString(raw, ["id", "order_id"]),
    orderCode: readString(raw, ["order_code", "orderCode"], "-"),
    planCode: normalizePlanCode(raw.plan_code ?? raw.planCode),
    amount: readNumber(raw, ["amount", "price"], 0),
    durationDays: readNumber(raw, ["duration_days", "durationDays"], 0),
    paymentMethod: normalizePaymentMethod(
      raw.payment_method ?? raw.paymentMethod,
    ),
    hasPaymentProof: Boolean(raw.has_payment_proof ?? raw.payment_proof_url),
    paymentProofUrl: readOptionalString(raw, [
      "payment_proof_url",
      "paymentProofUrl",
    ]),
    status: normalizeStatus(raw.status),
    rejectionReason: readOptionalString(raw, [
      "rejection_reason",
      "rejectionReason",
    ]),
    reviewedAt: readOptionalString(raw, ["reviewed_at", "reviewedAt"]),
    activatedAt: readOptionalString(raw, ["activated_at", "activatedAt"]),
    expiresAt: readOptionalString(raw, ["expires_at", "expiresAt"]),
    createdAt: readString(raw, ["created_at", "createdAt"], ""),
    updatedAt: readString(raw, ["updated_at", "updatedAt"], ""),
    user: userObj
      ? {
          id: readString(userObj, ["id"], ""),
          username: readString(userObj, ["username", "name"], "-"),
          email: readOptionalString(userObj, ["email"]),
          status: readOptionalString(userObj, ["status"]),
        }
      : null,
    reviewedBy: reviewerObj
      ? {
          id: readString(reviewerObj, ["id"], ""),
          username: readString(reviewerObj, ["username", "name"], "-"),
        }
      : null,
  };
}

function normalizePagination(
  payload: Record<string, unknown>,
  itemCount: number,
  requestedPage: number,
  requestedPerPage: number,
): PremiumOrdersPagination {
  const metaSource = isRecord(payload.meta) ? payload.meta : payload;

  const currentPage = Math.max(
    1,
    readNumber(metaSource, ["current_page", "currentPage", "page"], requestedPage),
  );
  const perPage = Math.max(
    1,
    readNumber(metaSource, ["per_page", "perPage", "limit"], requestedPerPage),
  );
  const total = Math.max(
    0,
    readNumber(metaSource, ["total", "total_items"], itemCount),
  );
  const lastPage = Math.max(
    1,
    readNumber(
      metaSource,
      ["last_page", "lastPage", "total_pages"],
      Math.ceil(total / perPage),
    ),
  );

  return { currentPage, lastPage, perPage, total };
}

function handleAuthFailure(response: Response): never | void {
  if (response.status === 401) {
    setCachedAdmin(null);
    throw new Error("Sesi admin telah berakhir. Silakan login kembali.");
  }
}

export async function getAdminPremiumOrders(
  params: GetPremiumOrdersParams = {},
): Promise<PremiumOrdersListResponse> {
  const page = params.page ?? 1;
  const perPage = params.perPage ?? 5;

  const query = new URLSearchParams();
  query.set("page", String(page));
  query.set("per_page", String(perPage));

  if (params.search && params.search.trim().length > 0) {
    query.set("search", params.search.trim());
  }
  if (params.status && params.status !== "all") {
    query.set("status", params.status);
  }

  let response: Response;
  try {
    response = await fetch(
      buildApiUrl(`/api/admin/premium-orders?${query.toString()}`),
      {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
        cache: "no-store",
        signal: params.signal,
      },
    );
  } catch (err) {
    if (params.signal?.aborted) throw err;
    throw new Error(
      "Tidak dapat terhubung ke server API. Periksa koneksi atau status backend.",
    );
  }

  handleAuthFailure(response);

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload)) {
    throw new Error("Format respons daftar order premium tidak valid.");
  }

  const rawList = Array.isArray(payload.data) ? payload.data : [];
  const items = rawList.map(normalizeOrder);
  const pagination = normalizePagination(payload, items.length, page, perPage);

  return { items, pagination };
}

export async function getAdminPremiumOrdersSummary(
  signal?: AbortSignal,
): Promise<PremiumOrdersSummary> {
  const [allRes, pendingRes, approvedRes, rejectedRes] = await Promise.all([
    getAdminPremiumOrders({ page: 1, perPage: 1, status: "all", signal }),
    getAdminPremiumOrders({ page: 1, perPage: 1, status: "pending", signal }),
    getAdminPremiumOrders({ page: 1, perPage: 1, status: "approved", signal }),
    getAdminPremiumOrders({ page: 1, perPage: 1, status: "rejected", signal }),
  ]);

  return {
    total: allRes.pagination.total,
    pending: pendingRes.pagination.total,
    approved: approvedRes.pagination.total,
    rejected: rejectedRes.pagination.total,
  };
}

export async function getAdminPremiumOrderDetail(
  id: string,
  signal?: AbortSignal,
): Promise<AdminPremiumOrder> {
  let response: Response;
  try {
    response = await fetch(
      buildApiUrl(`/api/admin/premium-orders/${encodeURIComponent(id)}`),
      {
        method: "GET",
        headers: getAuthHeaders(),
        credentials: "include",
        cache: "no-store",
        signal,
      },
    );
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new Error(
      "Tidak dapat terhubung ke server API. Periksa koneksi atau status backend.",
    );
  }

  handleAuthFailure(response);

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (isRecord(payload) && "data" in payload && isRecord(payload.data)) {
    return normalizeOrder(payload.data);
  }
  return normalizeOrder(payload);
}

export async function approveAdminPremiumOrder(
  id: string,
): Promise<AdminPremiumOrder> {
  const csrfToken = await getCsrfToken();

  let response: Response;
  try {
    response = await fetch(
      buildApiUrl(
        `/api/admin/premium-orders/${encodeURIComponent(id)}/approve`,
      ),
      {
        method: "PATCH",
        headers: getAuthHeaders({
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": csrfToken,
        }),
        credentials: "include",
      },
    );
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server API. Periksa koneksi atau status backend.",
    );
  }

  handleAuthFailure(response);

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (isRecord(payload) && "data" in payload && isRecord(payload.data)) {
    return normalizeOrder(payload.data);
  }
  return normalizeOrder(payload);
}

export async function rejectAdminPremiumOrder(
  id: string,
  rejectionReason: string,
): Promise<AdminPremiumOrder> {
  const csrfToken = await getCsrfToken();

  let response: Response;
  try {
    response = await fetch(
      buildApiUrl(
        `/api/admin/premium-orders/${encodeURIComponent(id)}/reject`,
      ),
      {
        method: "PATCH",
        headers: getAuthHeaders({
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": csrfToken,
        }),
        credentials: "include",
        body: JSON.stringify({
          rejection_reason: rejectionReason.trim(),
        }),
      },
    );
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server API. Periksa koneksi atau status backend.",
    );
  }

  handleAuthFailure(response);

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (isRecord(payload) && "data" in payload && isRecord(payload.data)) {
    return normalizeOrder(payload.data);
  }
  return normalizeOrder(payload);
}

export async function fetchAdminPremiumOrderProofBlob(
  id: string,
  signal?: AbortSignal,
): Promise<string> {
  let response: Response;
  try {
    response = await fetch(
      buildApiUrl(`/api/admin/premium-orders/${encodeURIComponent(id)}/proof`),
      {
        method: "GET",
        headers: getAuthHeaders({
          Accept: "image/*",
        }),
        credentials: "include",
        cache: "no-store",
        signal,
      },
    );
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new Error("Gagal memuat bukti pembayaran dari server.");
  }

  handleAuthFailure(response);

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response));
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}
