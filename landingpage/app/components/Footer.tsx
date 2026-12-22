"use client";

import Image from "next/image";
import { LANDING_LINKS, hasExternalUrl, type NoticeKind } from "@/app/lib/config";

export function Footer({
  onOpenNotice,
  basePath = "",
}: {
  onOpenNotice: (kind: NoticeKind) => void;
  basePath?: string;
}) {
  return (
    <footer className="footer dark-section">
      <div className="page-width footer-inner">
        <a className="footer-brand" href={`${basePath}#beranda`}>
          <Image
            src="/images/logo.jpeg"
            alt="Logo kucing solvzie.fess"
            width={41}
            height={41}
          />
          <span>
            powered by <b>solvzie.fess</b>
          </span>
        </a>
        <span className="footer-year">© 2026 solvzie.fess</span>
        <div className="footer-links">
          {hasExternalUrl(LANDING_LINKS.privacyPolicyUrl) ? (
            <a href={LANDING_LINKS.privacyPolicyUrl}>
              Kebijakan privasi <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <button type="button" onClick={() => onOpenNotice("privacy")}>
              Kebijakan privasi <span aria-hidden="true">↗</span>
            </button>
          )}
          {hasExternalUrl(LANDING_LINKS.contactUrl) ? (
            <a href={LANDING_LINKS.contactUrl}>
              Kontak <span aria-hidden="true">↗</span>
            </a>
          ) : (
            <button type="button" onClick={() => onOpenNotice("contact")}>
              Kontak <span aria-hidden="true">↗</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
