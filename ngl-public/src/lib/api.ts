
import { MAX_MESSAGE_LENGTH } from "./constants";

export interface NglDesign {
  backgroundType: "gradient" | "photo";
  gradientKey: string;
  designImageUrl: string | null;
  bubblePosition: string;
}

export interface NglProfile {
  slug: string;
  name: string;
  title: string;
  type: string;
  active: boolean;
  avatar: string | null;
  theme: string;
  design: NglDesign;
}

export interface SendMessageResult {
  ok: boolean;
  id?: string;
  createdAt?: string;
  error?: string;
}

const API_BASE = (import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "");

function normalizeSlug(slug: string): string {
  return slug.trim().replace(/^@+/, "").toLowerCase();
}

export async function getNgl(slug: string): Promise<NglProfile | null> {
  const normalized = normalizeSlug(slug);

  if (!normalized) {
    return null;
  }

  let response: Response;

  try {
    response = await fetch(
      `${API_BASE}/api/v1/public/ngls/${encodeURIComponent(normalized)}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      },
    );
  } catch {
    throw new Error("Tidak dapat terhubung ke server.");
  }

  if (response.status === 404) {
    return null;
  }

  const payload = await response.json().catch(() => null);
  const data =
    payload && typeof payload === "object" && "data" in payload
      ? payload.data
      : null;

  if (response.status === 403 && data && typeof data === "object") {
    return {
      slug: String(data.slug ?? normalized),
      name: String(data.title ?? data.name ?? normalized),
      title: String(data.title ?? data.name ?? normalized),
      type: "menfess",
      active: false,
      avatar: null,
      theme: "default",
      design: {
        backgroundType: "gradient",
        gradientKey: "candySunset",
        designImageUrl: null,
        bubblePosition: "tengah",
      },
    };
  }

  if (!response.ok || !data || typeof data !== "object") {
    return null;
  }

  const rawDesign =
    data.design && typeof data.design === "object" ? data.design : {};

  const avatarUrl =
    typeof data.avatar_url === "string" ? data.avatar_url : null;

  const designImageUrl =
    typeof rawDesign.design_image_url === "string"
      ? rawDesign.design_image_url
      : null;

  return {
    slug: String(data.slug ?? normalized),
    name: String(data.title ?? data.name ?? normalized),
    title: String(data.title ?? data.name ?? normalized),
    type: String(data.type ?? "menfess"),
    active: data.active !== false,
    avatar: avatarUrl,
    theme: String(rawDesign.gradient_key ?? "default"),
    design: {
      backgroundType:
        rawDesign.background_type === "photo" ? "photo" : "gradient",
      gradientKey: String(rawDesign.gradient_key ?? "candySunset"),
      designImageUrl,
      bubblePosition: String(rawDesign.bubble_position ?? "tengah"),
    },
  };
}

export async function sendMessage(
  slug: string,
  text: string,
): Promise<SendMessageResult> {
  const normalized = normalizeSlug(slug);
  const trimmed = text.trim();

  if (!trimmed) {
    return {
      ok: false,
      error: "Pesan tidak boleh kosong.",
    };
  }

  if (text.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: `Pesan maksimal ${MAX_MESSAGE_LENGTH} karakter.`,
    };
  }

  let response: Response;

  try {
    response = await fetch(
      `${API_BASE}/api/v1/public/ngls/${encodeURIComponent(normalized)}/messages`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: trimmed }),
      },
    );
  } catch {
    return {
      ok: false,
      error: "Tidak dapat terhubung ke server.",
    };
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const errMsg =
      payload &&
      typeof payload === "object" &&
      typeof payload.message === "string"
        ? payload.message
        : "Gagal mengirim pesan.";

    return {
      ok: false,
      error: errMsg,
    };
  }

  const data =
    payload && typeof payload === "object" && "data" in payload
      ? payload.data
      : null;

  return {
    ok: true,
    id:
      data && typeof data === "object" && data.id != null
        ? String(data.id)
        : undefined,
    createdAt:
      data && typeof data === "object" && typeof data.created_at === "string"
        ? data.created_at
        : new Date().toISOString(),
  };
}