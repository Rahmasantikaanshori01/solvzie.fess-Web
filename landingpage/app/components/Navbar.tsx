"use client";

import { useState } from "react";
import Image from "next/image";
import { DownloadButton } from "@/app/components/DownloadButton";
import { Icon } from "@/app/components/Icons";
import { NAV_LINKS } from "@/app/lib/data";

export function Navbar({
  onDownloadUnavailable,
  basePath = "",
  compactMobile = false,
}: {
  onDownloadUnavailable: () => void;
  basePath?: string;
  compactMobile?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      className={`nav-wrap${
        compactMobile
          ? " max-[360px]:!px-2 max-[360px]:[&_.brand]:!text-[17px] max-[360px]:[&_.brand_img]:!size-8 max-[360px]:[&_.nav-download]:!mr-0 max-[360px]:[&_.nav-download]:!min-h-11 max-[360px]:[&_.nav-download]:!px-2 max-[360px]:[&_.menu-toggle]:!size-11 max-[360px]:[&_.menu-toggle]:shrink-0"
          : ""
      }`}
    >
      <nav className="navbar" aria-label="Navigasi utama">
        <a
          className="brand"
          href={`${basePath}#beranda`}
          aria-label="solvzie.fess — beranda"
        >
          <Image src="/images/logo.jpeg" alt="" width={49} height={49} priority />
          <span>solvzie.fess</span>
        </a>
        <div className="nav-links">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={`${basePath}${item.href}`}>
              {item.label}
            </a>
          ))}
        </div>
        <DownloadButton
          className="button-purple nav-download"
          onUnavailable={onDownloadUnavailable}
          onAfterClick={() => setMenuOpen(false)}
        />
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span className={menuOpen ? "menu-active" : ""} />
        </button>
        {menuOpen && (
          <div className="mobile-menu" id="mobile-menu">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={`${basePath}${item.href}`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
                <Icon name="arrow" size={18} />
              </a>
            ))}
            <DownloadButton
              className="button-purple"
              onUnavailable={onDownloadUnavailable}
              onAfterClick={() => setMenuOpen(false)}
            />
          </div>
        )}
      </nav>
    </header>
  );
}
