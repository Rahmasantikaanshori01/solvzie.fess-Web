export type NoticeKind = "download" | "privacy" | "contact";

/**
 * Tautan eksternal atau unduhan yang belum tersedia dipusatkan di sini.
 * Nilai "#" menandakan tautan belum ditautkan dan akan membuka dialog informasi.
 */
export const LANDING_LINKS = {
  apkDownloadUrl: "#",
  privacyPolicyUrl: "#",
  contactUrl: "#",
} as const;

export function hasExternalUrl(url: string): boolean {
  return Boolean(url && url !== "#");
}
