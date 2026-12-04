"use client";

import { useState } from "react";
import Image from "next/image";
import { DownloadButton } from "@/app/components/DownloadButton";
import { Icon } from "@/app/components/Icons";
import { NAV_LINKS } from "@/app/lib/data";

export function Navbar({
  onDownloadUnavailable,
}: {
  onDownloadUnavailable: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="nav-wrap">
      <nav className="navbar" aria-label="Navigasi utama">
        <a className="brand" href="#beranda" aria-label="solvzie.fess — beranda">
          <Image src="/images/logo.jpeg" alt="" width={49} height={49} priority />
          <span>solvzie.fess</span>
        </a>
        <div className="nav-links">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href}>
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
                href={item.href}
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
