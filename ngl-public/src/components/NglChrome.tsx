import { useState, type ReactNode } from "react";

export type IconName = "arrow" | "lock" | "dice" | "check" | "close" | "spark" | "music";

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "arrow" && (
        <>
          <path d="M4 12h16M14 6l6 6-6 6" />
        </>
      )}
      {name === "lock" && (
        <>
          <rect x="5" y="10" width="14" height="11" rx="3" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
        </>
      )}
      {name === "dice" && (
        <>
          <rect x="3" y="3" width="18" height="18" rx="5" transform="rotate(8 12 12)" />
          <path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" strokeWidth="3" />
        </>
      )}
      {name === "check" && <path d="m5 12 4 4L19 6" strokeWidth="3" />}
      {name === "close" && <path d="m6 6 12 12M6 18 18 6" />}
      {name === "spark" && (
        <path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z" />
      )}
      {name === "music" && (
        <>
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </>
      )}
    </svg>
  );
}

export function Fish({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 130 76" fill="none" aria-hidden="true">
      <path
        d="M95 31c12-17 26-15 26-9l-6 16 5 16c1 7-16 5-26-8C67 75 21 63 7 42 22 16 66 4 95 31Z"
        fill="#FF9A32"
        stroke="#FFF8D8"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path d="M44 24c9 10 9 24 1 34" stroke="#E47524" strokeWidth="3" />
      <circle cx="29" cy="35" r="4" fill="#5E351F" />
      <path d="m64 41 13 5-8 7" fill="#FFD166" />
    </svg>
  );
}

export function Star({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <path
        d="m50 5 13 27 30 5-22 22 5 31-26-14-27 14 5-31L6 37l31-5Z"
        fill="#FFD166"
        stroke="#FFF5DE"
        strokeWidth="4"
      />
      <path d="m50 15 10 23 25 3-18 18 4 23-21-12-21 12 4-23-18-18 25-3Z" fill="#A987ED" />
    </svg>
  );
}

export function Avatar({ src, alt }: { src?: string | null; alt?: string }) {
  return (
    <div className="avatar">
      {src ? (
        <img src={src} alt={alt || "Avatar"} />
      ) : (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path d="M6 48c0-15 10-20 18-20s18 5 18 20" fill="#7960CE" />
          <ellipse cx="24" cy="21" rx="12" ry="14" fill="#F3BE95" />
          <path d="M12 22C5 1 38-2 37 19l-7-4-3-6c-1 8-9 9-15 13Z" fill="#333548" />
          <circle cx="20" cy="21" r="1" fill="#333548" />
          <circle cx="29" cy="21" r="1" fill="#333548" />
          <path d="M21 27q3 3 6-1" fill="none" stroke="#B97865" strokeWidth="1.5" />
        </svg>
      )}
    </div>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="wordmark" href="./" aria-label="solvzie.fess beranda">
          <img
            src="/logo-192.png"
            alt="solvzie.fess"
            className="brand-logo rounded-full object-cover"
          />
          solvzie<span className="brand-dot">.</span>fess<span className="brand-mini">®</span>
        </a>
        <button className="privacy-button" onClick={() => setPrivacyOpen(true)}>
          <span className="live-dot" /> rahasiamu aman <Icon name="lock" size={14} />
        </button>
      </header>

      <main>
        <section className="hero" aria-label="solvzie.fess — kirim dan terima pesan anonim">
          <div className="hero-art">
            <img
              className="desk-image"
              src="/images/solvzie-desk.png"
              alt="Ilustrasi meja kerja dengan laptop biru, minuman ungu, dan sticky note warna-warni"
            />
            <div className="screen-title" role="img" aria-label="SOLVZIE.FESS">
              {["SOLVZIE", ".FESS"].map((line, row) => (
                <span className="title-line" key={line} aria-hidden="true">
                  {[...line].map((letter, index) => (
                    <span
                      className={`title-letter${letter === "." ? " title-dot" : ""}`}
                      data-title={letter}
                      key={index}
                    >
                      {letter}
                    </span>
                  ))}
                  {row === 1 && <span className="title-spark">✳</span>}
                </span>
              ))}
            </div>
            <div className="hero-badges">
              <span className="badge anonymous">ANONYMOUS</span>
              <span className="badge songfess">MENFESS + SONGFESS</span>
            </div>
            <div className="year-sticker floating">
              <span>EST.</span>2026
              <Icon name="spark" size={15} />
            </div>
          </div>
          <div className="hero-caption">
            <span className="caption-line" />
            Kirim dan terima pesan anonim
            <span className="caption-line" />
          </div>
          <p className="hero-subtitle">Sedikit rahasia. Banyak cerita.</p>
          <Star className="hero-star floating" />
          <span className="tiny-spark spark-one">+</span>
          <span className="tiny-spark spark-two">+</span>
        </section>

        {children}
      </main>

      <footer className="site-footer">
        <div className="footer-rule" />
        <div className="footer-content">
          <span>
            powered by <strong>solvzie.fess</strong>
          </span>
          <span className="footer-middle">tempat kata-kata menemukan jalannya.</span>
          <span className="footer-made">
            dibuat dengan hati <Icon name="spark" size={16} />
          </span>
        </div>
        <Fish className="footer-fish" />
      </footer>

      {privacyOpen && (
        <div className="modal-backdrop" onClick={() => setPrivacyOpen(false)}>
          <section
            className="info-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              autoFocus
              aria-label="Tutup"
              onClick={() => setPrivacyOpen(false)}
            >
              <Icon name="close" />
            </button>
            <Icon name="lock" size={34} />
            <h2 id="modal-title">Rahasiamu aman.</h2>
            <p>
              Ini adalah prototipe solvzie.fess. Pesan hanya ditampilkan di perangkatmu dan belum
              dikirim atau disimpan ke inbox mana pun. Kamu tidak perlu memasukkan nama untuk
              mencoba.
            </p>
            <button className="primary-button" onClick={() => setPrivacyOpen(false)}>
              Oke, mengerti
              <Icon name="check" />
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

export function CardDecorations() {
  return (
    <>
      <div className="side-polaroid floating" aria-hidden="true">
        <span className="tape" />
        <div className="polaroid-art">
          <span className="mini-speech">psst…</span>
          <Fish />
        </div>
        <span>
          pesan kecil,
          <br />
          senyum seharian.
        </span>
        <svg className="doodle-arrow" viewBox="0 0 100 90" fill="none">
          <path
            d="M12 8C-8 67 75 70 88 27m-19 8 20-11 6 23"
            stroke="#BAE4CC"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="sticky-note floating" aria-hidden="true">
        <span className="sticky-pin" />
        nggak perlu nama,
        <br />
        cukup kata-kata.<span className="sticky-heart">♡</span>
      </div>
    </>
  );
}
