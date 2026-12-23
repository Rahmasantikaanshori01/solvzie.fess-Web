import type {
  PlatformSettings,
  UpdatePlatformSettingsPayload,
} from "@/lib/types/settings";
import { getCsrfToken, setCachedAdmin } from "@/lib/services/auth";
import {
  buildApiUrl,
  getAuthHeaders,
  isRecord,
  parseApiErrorMessage,
  readOptionalString,
} from "@/lib/utils/api";

function readBoolean(
  obj: Record<string, unknown>,
  keys: string[],
  fallback = false,
): boolean {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val !== 0;
    if (typeof val === "string") {
      const normalized = val.toLowerCase().trim();
      if (normalized === "true" || normalized === "1" || normalized === "on") {
        return true;
      }
      if (normalized === "false" || normalized === "0" || normalized === "off") {
        return false;
      }
    }
  }
  return fallback;
}

function normalizeSettings(raw: unknown): PlatformSettings | null {
  if (!isRecord(raw)) {
    return null;
  }

  const appName = readOptionalString(raw, ["app_name", "appName", "name"]);
  const description = readOptionalString(raw, [
    "description",
    "app_description",
    "appDescription",
  ]);
  const hasNotificationsField =
    "notifications_enabled" in raw ||
    "notificationsEnabled" in raw ||
    "notifications" in raw ||
    "is_notifications_enabled" in raw;

  if (appName === null && description === null && !hasNotificationsField) {
    return null;
  }

  return {
    appName: appName ?? "",
    description: description ?? "",
    notificationsEnabled: readBoolean(
      raw,
      [
        "notifications_enabled",
        "notificationsEnabled",
        "notifications",
        "is_notifications_enabled",
      ],
      false,
    ),
  };
}

export async function getPlatformSettings(
  signal?: AbortSignal,
): Promise<PlatformSettings | null> {
  let response: Response;
  try {
    response = await fetch(buildApiUrl("/api/admin/settings"), {
      method: "GET",
      headers: getAuthHeaders(),
      credentials: "include",
      signal,
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new Error(
      "Tidak dapat terhubung ke server API. Periksa koneksi atau status backend.",
    );
  }

  if (response.status === 401) {
    setCachedAdmin(null);
    throw new Error("Sesi admin telah berakhir. Silakan login kembali.");
  }

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response));
  }

  const payload: unknown = await response.json();
  if (isRecord(payload) && "data" in payload) {
    if (payload.data === null) return null;
    return normalizeSettings(payload.data);
  }
  return normalizeSettings(payload);
}

export async function updatePlatformSettings(
  input: UpdatePlatformSettingsPayload,
): Promise<PlatformSettings> {
  const csrfToken = await getCsrfToken();

  let response: Response;
  try {
    response = await fetch(buildApiUrl("/api/admin/settings"), {
      method: "PUT",
      headers: getAuthHeaders({
        "Content-Type": "application/json",
        "X-CSRF-TOKEN": csrfToken,
      }),
      credentials: "include",
      body: JSON.stringify({
        app_name: input.appName.trim(),
        description: input.description.trim(),
        notifications_enabled: input.notificationsEnabled,
      }),
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server API. Perubahan belum disimpan.",
    );
  }

  if (response.status === 401) {
    setCachedAdmin(null);
    throw new Error("Sesi admin telah berakhir. Silakan login kembali.");
  }

  if (!response.ok) {
    throw new Error(await parseApiErrorMessage(response));
  }

  const payload: unknown = await response.json();
  const data =
    isRecord(payload) && "data" in payload ? payload.data : payload;
  const normalized = normalizeSettings(data);

  return (
    normalized ?? {
      appName: input.appName.trim(),
      description: input.description.trim(),
      notificationsEnabled: input.notificationsEnabled,
    }
  );
}
