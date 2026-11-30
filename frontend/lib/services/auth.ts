import type {
  AdminProfile,
  LoginCredentials,
  LoginResult,
} from "@/lib/types/auth";
import {
  buildApiUrl,
  clearStoredAuthToken,
  getAuthHeaders,
  isRecord,
  readOptionalString,
  readString,
  setStoredAuthToken,
} from "@/lib/utils/api";

function normalizeAdminProfile(raw: unknown): AdminProfile {
  if (!isRecord(raw)) {
    return {
      id: "admin",
      name: "Admin",
      email: null,
      username: null,
      avatarUrl: null,
    };
  }

  const source = isRecord(raw.admin)
    ? raw.admin
    : isRecord(raw.user)
      ? raw.user
      : raw;

  const username = readOptionalString(source, ["username"]);
  const email = readOptionalString(source, ["email"]);
  const name = readString(source, ["name", "username", "email"], "Admin");

  return {
    id: readString(source, ["id", "admin_id", "user_id", "uuid"], "admin"),
    name,
    email,
    username,
    avatarUrl: readOptionalString(source, ["avatar_url", "avatarUrl", "avatar"]),
  };
}

function extractAuthToken(payload: unknown): string | null {
  if (!isRecord(payload)) return null;
  const direct = readOptionalString(payload, [
    "token",
    "access_token",
    "accessToken",
  ]);
  if (direct) return direct;

  if (isRecord(payload.data)) {
    return readOptionalString(payload.data, [
      "token",
      "access_token",
      "accessToken",
    ]);
  }
  return null;
}

async function extractSafeAuthError(
  response: Response,
  fallbackMessage: string,
): Promise<string> {
  if (response.status === 401 || response.status === 422) {
    try {
      const body: unknown = await response.json();
      if (isRecord(body) && typeof body.message === "string" && body.message.trim()) {
        return body.message.trim();
      }
    } catch {
      // Ignore non-JSON bodies
    }
    return "Email/username atau password salah.";
  }

  if (response.status === 404) {
    return "Layanan autentikasi belum tersedia.";
  }

  if (response.status >= 500) {
    return "Terjadi gangguan pada server autentikasi. Silakan coba lagi nanti.";
  }

  try {
    const body: unknown = await response.json();
    if (isRecord(body) && typeof body.message === "string" && body.message.trim()) {
      return body.message.trim();
    }
  } catch {
    // Ignore non-JSON bodies
  }

  return fallbackMessage;
}

export async function loginAdmin(
  credentials: LoginCredentials,
): Promise<LoginResult> {
  const identifier = credentials.identifier.trim();

  let response: Response;
  try {
    response = await fetch(buildApiUrl("/api/admin/login"), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        email: identifier,
        username: identifier,
        password: credentials.password,
      }),
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server autentikasi. Periksa koneksi atau status backend.",
    );
  }

  if (!response.ok) {
    throw new Error(
      await extractSafeAuthError(response, "Gagal melakukan login admin."),
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // Allow 200/204 empty JSON responses for cookie-based auth
  }

  const token = extractAuthToken(payload);
  if (token) {
    setStoredAuthToken(token);
  }

  const dataSource =
    isRecord(payload) && "data" in payload ? payload.data : payload;
  const admin = normalizeAdminProfile(dataSource);

  return { admin, token };
}

export async function getCurrentAdmin(
  signal?: AbortSignal,
): Promise<AdminProfile | null> {
  let response: Response;
  try {
    response = await fetch(buildApiUrl("/api/admin/me"), {
      method: "GET",
      headers: getAuthHeaders(),
      credentials: "include",
      signal,
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new Error("Gagal memeriksa sesi autentikasi admin.");
  }

  if (response.status === 401 || response.status === 403) {
    clearStoredAuthToken();
    return null;
  }

  if (!response.ok) {
    throw new Error(
      await extractSafeAuthError(response, "Gagal memeriksa sesi admin."),
    );
  }

  const payload: unknown = await response.json();
  const dataSource =
    isRecord(payload) && "data" in payload ? payload.data : payload;
  return normalizeAdminProfile(dataSource);
}

export async function logoutAdmin(): Promise<void> {
  let response: Response;
  try {
    response = await fetch(buildApiUrl("/api/admin/logout"), {
      method: "POST",
      headers: getAuthHeaders(),
      credentials: "include",
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server untuk logout. Silakan coba lagi.",
    );
  }

  if (!response.ok) {
    throw new Error(
      await extractSafeAuthError(response, "Gagal logout dari panel admin."),
    );
  }

  clearStoredAuthToken();
}
