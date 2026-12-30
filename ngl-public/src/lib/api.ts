import { MAX_MESSAGE_LENGTH } from "./constants.ts";

export interface NglDesign {
  backgroundType: "gradient" | "photo" | "pattern";
  gradientKey: string;
  patternTemplate: string | null;
  designImageUrl: string | null;
  bubblePosition: string;
}

export interface SongRequestPayload {
  title: string;
  artist: string;
  album?: string;
  duration?: string;
  thumbnail?: string;
}

export interface NglProfile {
  slug: string;
  name: string;
  title: string;
  type: string;
  active: boolean;
  avatar: string | null;
  theme: string;
  isPremium: boolean;
  songRequestEnabled: boolean;
  design: NglDesign;
}

export interface SendMessageResult {
  ok: boolean;
  id?: string;
  createdAt?: string;
  error?: string;
}

const API_BASE = (
  typeof import.meta !== "undefined" &&
  typeof import.meta.env === "object" &&
  import.meta.env !== null
    ? (import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000")
    : "http://127.0.0.1:8000"
).replace(/\/$/, "");

function normalizeSlug(slug: string): string {
  return slug.trim().replace(/^@+/, "").toLowerCase();
}

export function resolveSongRequestEnabled(
  data: Record<string, unknown>,
): boolean {
  if (typeof data.song_request_enabled === "boolean") {
    return data.song_request_enabled;
  }

  const rawFeatures =
    data.features && typeof data.features === "object"
      ? (data.features as Record<string, unknown>)
      : null;

  if (rawFeatures && typeof rawFeatures.song_request === "boolean") {
    return rawFeatures.song_request;
  }

  return false;
}

export function normalizeNglProfile(
  data: Record<string, unknown>,
  fallbackSlug = "",
): NglProfile {
  const rawDesign =
    data.design && typeof data.design === "object"
      ? (data.design as Record<string, unknown>)
      : {};

  const avatarUrl =
    typeof data.avatar_url === "string" ? data.avatar_url : null;

  const designImageUrl =
    typeof rawDesign.design_image_url === "string"
      ? rawDesign.design_image_url
      : null;

  const rawBgType = String(rawDesign.background_type ?? "gradient");
  const backgroundType: NglDesign["backgroundType"] =
    rawBgType === "photo"
      ? "photo"
      : rawBgType === "pattern"
        ? "pattern"
        : "gradient";

  const isPremium = data.is_premium === true;
  const songRequestEnabled = resolveSongRequestEnabled(data);

  return {
    slug: String(data.slug ?? fallbackSlug),
    name: String(data.title ?? data.name ?? fallbackSlug),
    title: String(data.title ?? data.name ?? fallbackSlug),
    type: String(data.type ?? "menfess"),
    active: data.active !== false,
    avatar: avatarUrl,
    theme: String(rawDesign.gradient_key ?? "default"),
    isPremium,
    songRequestEnabled,
    design: {
      backgroundType,
      gradientKey: String(rawDesign.gradient_key ?? "candySunset"),
      patternTemplate:
        typeof rawDesign.pattern_template === "string"
          ? rawDesign.pattern_template
          : null,
      designImageUrl,
      bubblePosition: String(rawDesign.bubble_position ?? "tengah"),
    },
  };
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
      isPremium: false,
      songRequestEnabled: false,
      design: {
        backgroundType: "gradient",
        gradientKey: "candySunset",
        patternTemplate: null,
        designImageUrl: null,
        bubblePosition: "tengah",
      },
    };
  }

  if (!response.ok || !data || typeof data !== "object") {
    return null;
  }

  return normalizeNglProfile(data as Record<string, unknown>, normalized);
}

export async function searchSongs(
  query: string,
  signal?: AbortSignal,
): Promise<SongRequestPayload[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  try {
    const response = await fetch(
      `${API_BASE}/api/v1/public/songs/search?q=${encodeURIComponent(trimmed)}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal,
      },
    );

    if (!response.ok) {
      return [];
    }

    const payload = await response.json().catch(() => null);
    const items =
      payload && typeof payload === "object" && Array.isArray(payload.data)
        ? payload.data
        : [];

    return items
      .filter(
        (item: unknown): item is Record<string, unknown> =>
          Boolean(item) && typeof item === "object",
      )
      .map((item: Record<string, unknown>) => ({
        title: String(item.title ?? "").trim(),
        artist: String(item.artist ?? "").trim(),
        album: typeof item.album === "string" ? item.album.trim() : undefined,
        duration:
          typeof item.duration === "string" ? item.duration.trim() : undefined,
        thumbnail:
          typeof item.thumbnail === "string" ? item.thumbnail.trim() : undefined,
      }))
      .filter((item: SongRequestPayload) => item.title.length > 0);
  } catch {
    return [];
  }
}

export async function sendMessage(
  slug: string,
  text: string,
  songRequest?: SongRequestPayload | null,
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

  const body: Record<string, unknown> = {
    content: trimmed,
  };

  if (songRequest && songRequest.title.trim().length > 0) {
    body.song_request = {
      title: songRequest.title.trim(),
      artist: songRequest.artist.trim(),
      ...(songRequest.album ? { album: songRequest.album.trim() } : {}),
      ...(songRequest.duration ? { duration: songRequest.duration.trim() } : {}),
      ...(songRequest.thumbnail ? { thumbnail: songRequest.thumbnail.trim() } : {}),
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
        body: JSON.stringify(body),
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
