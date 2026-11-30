import { MAX_MESSAGE_LENGTH } from "./constants";

export interface NglProfile {
  slug: string;
  name: string;
  avatar: string | null;
  theme: "default";
}

export interface SendMessageResult {
  ok: boolean;
  id?: string;
  createdAt?: string;
  error?: string;
}

/**
 * Temporary mock profiles.
 * Replace `getNgl` and `sendMessage` implementations with Supabase / Firebase calls later.
 * Never place API keys or secrets directly in client source files; use `import.meta.env.VITE_*`.
 */
const MOCK_PROFILES: Record<string, NglProfile> = {
  raka: {
    slug: "raka",
    name: "Raka",
    avatar: null,
    theme: "default",
  },
  nadia: {
    slug: "nadia",
    name: "Nadia",
    avatar: null,
    theme: "default",
  },
};

function normalizeSlug(slug: string): string {
  return slug.trim().toLowerCase();
}

/**
 * Fetch public NGL profile metadata by slug.
 *
 * Future Supabase replacement example:
 * const { data, error } = await supabase
 *   .from("ngl_profiles")
 *   .select("slug, name, avatar_url, theme")
 *   .eq("slug", normalizeSlug(slug))
 *   .maybeSingle();
 */
export async function getNgl(slug: string): Promise<NglProfile | null> {
  const normalized = normalizeSlug(slug);
  if (!normalized) {
    return null;
  }

  return MOCK_PROFILES[normalized] ?? null;
}

/**
 * Send an anonymous message to an NGL inbox.
 *
 * Future Supabase replacement example:
 * const { data, error } = await supabase
 *   .from("ngl_messages")
 *   .insert({ recipient_slug: normalizeSlug(slug), body: trimmed })
 *   .select("id, created_at")
 *   .single();
 */
export async function sendMessage(
  slug: string,
  text: string,
): Promise<SendMessageResult> {
  const normalized = normalizeSlug(slug);
  const profile = await getNgl(normalized);
  if (!profile) {
    return {
      ok: false,
      error: "NGL tidak ditemukan.",
    };
  }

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

  await new Promise((resolve) => setTimeout(resolve, 350));

  return {
    ok: true,
    id: `mock-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
}
