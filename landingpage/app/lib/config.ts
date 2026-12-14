export type NoticeKind = "download" | "privacy" | "contact";

export const APP_DOWNLOAD_URL =
  "https://github.com/Rahmasantikaanshori01/solvzie.fess-Mobile/releases/latest/download/solvzie-fess.apk";

/**
 * Tautan eksternal landing page.
 * Nilai "#" menandakan tautan belum ditautkan dan akan membuka dialog informasi.
 */
export const LANDING_LINKS = {
  apkDownloadUrl: APP_DOWNLOAD_URL,
  privacyPolicyUrl: "#",
  contactUrl: "#",
} as const;

export function hasExternalUrl(url: string): boolean {
  return Boolean(url && url !== "#");
}
