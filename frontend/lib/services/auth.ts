
import type {
  AdminProfile,
  LoginCredentials,
  LoginResult,
} from "@/lib/types/auth";

import {
  buildApiUrl,
  isRecord,
  readOptionalString,
  readString,
} from "@/lib/utils/api";

// Cache profil Admin selama aplikasi berjalan
let cachedAdmin: AdminProfile | null = null;

export function getCachedAdmin(): AdminProfile | null {
  return cachedAdmin;
}

export function setCachedAdmin(admin: AdminProfile | null): void {
  cachedAdmin = admin;
}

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

  return {
    id: readString(source, ["id", "admin_id", "user_id", "uuid"], "admin"),
    name: readString(source, ["name", "username", "email"], "Admin"),
    email,
    username,
    avatarUrl: readOptionalString(source, [
      "avatar_url",
      "avatarUrl",
      "avatar",
    ]),
  };
}

export async function getCsrfToken(): Promise<string> {
  let response: Response;

  try {
    response = await fetch(buildApiUrl("/api/admin/csrf-token"), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server autentikasi.");
  }

  if (!response.ok) {
    throw new Error("Gagal mendapatkan CSRF token dari server.");
  }

  const payload: unknown = await response.json();

  if (!isRecord(payload) || typeof payload.csrf_token !== "string") {
    throw new Error("CSRF token tidak ditemukan.");
  }

  return payload.csrf_token;
}

async function extractSafeAuthError(
  response: Response,
  fallbackMessage: string,
): Promise<string> {
  try {
    const body: unknown = await response.json();

    if (isRecord(body)) {
      if (isRecord(body.errors)) {
        const usernameErrors = body.errors.username;
        const passwordErrors = body.errors.password;

        const firstError = Array.isArray(usernameErrors)
          ? usernameErrors[0]
          : Array.isArray(passwordErrors)
            ? passwordErrors[0]
            : null;

        if (typeof firstError === "string") {
          return firstError;
        }
      }

      if (typeof body.message === "string" && body.message.trim()) {
        return body.message.trim();
      }
    }
  } catch {
    // Abaikan response yang bukan JSON.
  }

  if (response.status === 401 || response.status === 422) {
    return "Username atau password salah.";
  }

  if (response.status === 404) {
    return "Layanan autentikasi belum tersedia.";
  }

  if (response.status >= 500) {
    return "Terjadi gangguan pada server autentikasi.";
  }

  return fallbackMessage;
}

export async function loginAdmin(
  credentials: LoginCredentials,
): Promise<LoginResult> {
  const csrfToken = await getCsrfToken();

  let response: Response;

  try {
    response = await fetch(buildApiUrl("/api/admin/login"), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-CSRF-TOKEN": csrfToken,
      },
      credentials: "include",
      body: JSON.stringify({
        username: credentials.identifier.trim(),
        password: credentials.password,
      }),
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server autentikasi.");
  }

  if (!response.ok) {
    throw new Error(
      await extractSafeAuthError(response, "Gagal melakukan login admin."),
    );
  }

  const payload: unknown = await response.json();
  const dataSource =
    isRecord(payload) && "data" in payload ? payload.data : payload;

  const admin = normalizeAdminProfile(dataSource);

  // Simpan profil setelah login berhasil
  setCachedAdmin(admin);

  return {
    admin,
    token: null,
  };
}

export async function getCurrentAdmin(
  signal?: AbortSignal,
): Promise<AdminProfile | null> {
  let response: Response;

  try {
    response = await fetch(buildApiUrl("/api/admin/me"), {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      credentials: "include",
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (signal?.aborted) throw error;

    throw new Error("Gagal memeriksa sesi autentikasi admin.");
  }

  if (response.status === 401 || response.status === 403) {
    setCachedAdmin(null);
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

  const admin = normalizeAdminProfile(dataSource);

  // Perbarui cache berdasarkan sesi dari server
  setCachedAdmin(admin);

  return admin;
}

export async function logoutAdmin(): Promise<void> {
  const csrfToken = await getCsrfToken();

  let response: Response;

  try {
    response = await fetch(buildApiUrl("/api/admin/logout"), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "X-CSRF-TOKEN": csrfToken,
      },
      credentials: "include",
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server untuk logout.");
  }

  if (!response.ok) {
    throw new Error(
      await extractSafeAuthError(response, "Gagal logout dari panel admin."),
    );
  }

  // Hapus cache setelah logout berhasil
  setCachedAdmin(null);
}
