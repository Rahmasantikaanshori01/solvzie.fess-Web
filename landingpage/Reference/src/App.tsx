import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

// Isi dengan URL file APK resmi saat sudah tersedia.
const URL_APK = "";

type IconName =
  | "download"
  | "arrow"
  | "message"
  | "link"
  | "design"
  | "story"
  | "inbox"
  | "users"
  | "shield"
  | "check"
  | "android";

function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    download: (
      <>
        <path d="M12 3v12m-5-5 5 5 5-5" />
        <path d="M4 15v5h16v-5" />
      </>
    ),
    arrow: (
      <>
        <path d="M4 12h15m-6-6 6 6-6 6" />
      </>
    ),
    message: <path d="M20 11a8 8 0 0 1-8 8H5l-4 3 2-7A9 9 0 1 1 20 11Z" />,
    link: (
      <>
        <path
          d="m10 13 4-4m-6 7-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m0 2 1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0"
          transform="translate(2 0)"
        />
      </>
    ),
    design: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M3 9h18M9 9v12m6-16v2M5 5v2" />
      </>
    ),
    story: (
      <>
        <rect x="5" y="2" width="14" height="20" rx="4" />
        <path d="M9 18h6m-3-4V6m-3 3 3-3 3 3" />
      </>
    ),
    inbox: (
      <>
        <path d="m5 4-3 9v7h20v-7l-3-9ZM2 13h6l2 3h4l2-3h6" />
        <path d="M8 8h8" />
      </>
    ),
    users: (
      <>
        <circle cx="9" cy="8" r="4" />
        <path d="M2 21v-3a7 7 0 0 1 14 0v3m1-17a4 4 0 0 1 0 8m2 3a6 6 0 0 1 3 6" />
      </>
    ),
    shield: (
      <>
        <path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    android: (
      <>
        <path d="M4 11a8 8 0 0 1 16 0v7H4Zm3-7L5 1m12 3 2-3M2 11v7m20-7v7M8 18v4m8-4v4" />
        <path d="M8 8h.01M16 8h.01" />
      </>
    ),
  };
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
      {paths[name]}
    </svg>
  );
}

function Star({ className = "", color = "#FFD166" }: { className?: string; color?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <path
        d="m50 5 12 29 31 3-24 22 7 32-26-17-27 17 7-32L6 37l32-3Z"
        fill={color}
        stroke="white"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="m40 42 6-12" stroke="white" strokeWidth="4" strokeLinecap="round" opacity=".65" />
    </svg>
  );
}

function Fish({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 180 105" aria-hidden="true">
      <path
        d="M133 39c10-10 22-17 34-14l-5 25 5 24c-13 3-24-4-34-14C100 104 35 95 8 59c-5-7-5-11 0-17C39 9 105 4 133 39Z"
        fill="#FF9A4D"
        stroke="#fff9e9"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path d="M65 24c11 12 13 38 0 57" fill="none" stroke="#e77a30" strokeWidth="4" />
      <path
        d="m91 44 19 8-19 9"
        fill="#FFD166"
        stroke="#e77a30"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="38" cy="45" r="6" fill="#174454" />
      <circle cx="36" cy="43" r="2" fill="white" />
      <path
        d="M18 62q9 7 17 0"
        fill="none"
        stroke="#af5a28"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SectionLabel({ children, color = "purple" }: { children: ReactNode; color?: string }) {
  return <span className={`section-label label-${color}`}>{children}</span>;
}

const features: { title: string; text: string; icon: IconName; color: string; number: string }[] = [
  {
    title: "Pesan anonim",
    text: "Beri ruang buat pesan jujur, tanpa harus tahu siapa pengirimnya.",
    icon: "message",
    color: "pink",
    number: "01",
  },
  {
    title: "Link pribadi",
    text: "Satu link milikmu, siap dibagikan ke teman-temanmu.",
    icon: "link",
    color: "mint",
    number: "02",
  },
  {
    title: "Template desain",
    text: "Pilih tampilan yang paling kamu banget untuk pesan favoritmu.",
    icon: "design",
    color: "purple",
    number: "03",
  },
  {
    title: "Bagikan ke story",
    text: "Ubah pesan favorit jadi story Instagram dengan mudah.",
    icon: "story",
    color: "orange",
    number: "04",
  },
  {
    title: "Inbox dan arsip",
    text: "Baca pesan yang masuk dan simpan di arsipmu.",
    icon: "inbox",
    color: "yellow",
    number: "05",
  },
  {
    title: "Akun bersama",
    text: "Kelola pesan bareng teman lewat satu akun bersama.",
    icon: "users",
    color: "blue",
    number: "06",
  },
];

const faqs = [
  {
    question: "Apakah solvzie.fess gratis?",
    answer:
      "Ya, kamu bisa menggunakan solvzie.fess secara gratis. Unduh APK-nya dan mulai buat link pribadimu.",
  },
  {
    question: "Identitas pengirim benar-benar rahasia?",
    answer:
      "Ya. Pesan dikirim secara anonim, jadi identitas pengirim tidak ditampilkan kepada penerima.",
  },
  {
    question: "Sudah ada versi iPhone?",
    answer: "Belum. Saat ini solvzie.fess hanya tersedia untuk Android melalui file APK.",
  },
  {
    question: "Bagaimana cara request lagu?",
    answer: "Cukup tulis request lagu di dalam pesan yang kamu kirim.",
  },
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaqs, setOpenFaqs] = useState<number[]>([]);
  const [notice, setNotice] = useState<"download" | "privacy" | "contact" | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (notice) dialog.current?.showModal();
    else dialog.current?.close();
  }, [notice]);

  function Download({
    children = "Unduh APK",
    className = "",
  }: {
    children?: ReactNode;
    className?: string;
  }) {
    return (
      <a
        href={URL_APK || "#instal"}
        className={`button ${className}`}
        download={URL_APK ? true : undefined}
        onClick={(event) => {
          if (!URL_APK) {
            event.preventDefault();
            setNotice("download");
          }
          setMenuOpen(false);
        }}
      >
        <Icon name="download" size={19} />
        <span>{children}</span>
      </a>
    );
  }

  const navLinks = [
    ["Fitur", "#fitur"],
    ["Cara kerja", "#cara-kerja"],
    ["Instal", "#instal"],
    ["FAQ", "#faq"],
  ];

  return (
    <>
      <header className="nav-wrap">
        <nav className="navbar" aria-label="Navigasi utama">
          <a className="brand" href="#beranda" aria-label="solvzie.fess — beranda">
            <img src="/images/logo.jpeg" alt="" />
            <span>solvzie.fess</span>
          </a>
          <div className="nav-links">
            {navLinks.map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </div>
          <Download className="button-purple nav-download" />
          <button
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span />
            <span className={menuOpen ? "menu-active" : ""} />
          </button>
          {menuOpen && (
            <div className="mobile-menu" id="mobile-menu">
              {navLinks.map(([label, href]) => (
                <a key={href} href={href} onClick={() => setMenuOpen(false)}>
                  {label}
                  <Icon name="arrow" size={18} />
                </a>
              ))}
              <Download className="button-purple" />
            </div>
          )}
        </nav>
      </header>

      <main>
        <section id="beranda" className="hero section-grid">
          <div className="hero-inner page-width">
            <div className="hero-copy">
              <div className="hero-eyebrow">
                <span className="tiny-star">✦</span> PESAN KECIL, CERITA BESAR.
              </div>
              <div className="wordmark" aria-label="solvzie.fess">
                <span>so<span className="wordmark-pink">l</span>vz<span className="wordmark-pink">i</span>e</span>
                <span className="wordmark-second">
                  .fess
                  <span className="wordmark-spark" aria-hidden="true">
                    ✳
                  </span>
                </span>
              </div>
              <h1>
                Terima pesan anonim,
                <br />
                <span>seru dan aman!</span>
              </h1>
              <p className="hero-description">
                Buat link-mu, bagikan ke teman, lalu jadikan pesan favorit story Instagram.
              </p>
              <div className="hero-actions">
                <Download className="button-purple" />
                <a href="#cara-kerja" className="button button-outline">
                  Lihat cara kerja <Icon name="arrow" size={18} />
                </a>
              </div>
              <div className="android-note">
                <Icon name="android" size={16} />
                <span>Khusus Android · versi 1.0</span>
              </div>
            </div>
            <div className="hero-art">
              <div className="orbit orbit-one" />
              <div className="orbit orbit-two" />
              <div className="story-tag">
                DARI INBOX KE STORY <span>↗</span>
              </div>
              <Star className="sticker hero-star" color="#F9A8C4" />
              <div className="phone">
                <div className="phone-screen">
                  <img
                    src="/images/story-app.jpeg"
                    alt="Contoh story solvzie.fess: pesan anonim untuk @jihan berbunyi terima kasih sudah jadi teman sekelas yang baik!"
                    fetchPriority="high"
                  />
                </div>
                <div className="phone-camera" />
                <span className="phone-button phone-button-one" />
                <span className="phone-button phone-button-two" />
              </div>
              <div className="sticker year-badge">
                <span>EDISI</span>
                <strong>2026</strong>
                <span>JADI DIRIMU!</span>
              </div>
              <Fish className="sticker hero-fish" />
              <div className="sticker sticky-note">
                ada yang mau
                <br />
                bilang sesuatu...<span>ke kamu ♡</span>
              </div>
              <svg className="doodle-arrow" viewBox="0 0 100 100" aria-hidden="true">
                <path
                  d="M6 10c85-5 58 65 18 41S87 28 83 88m-12-13 13 15 10-16"
                  fill="none"
                  stroke="#FFD166"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="art-spark spark-one" aria-hidden="true">
                ✦
              </span>
              <span className="art-spark spark-two" aria-hidden="true">
                ✦
              </span>
            </div>
          </div>
          <div className="hero-bottom page-width">
            <span>SEDIKIT MISTERI. BANYAK CERITA.</span>
            <a href="#fitur">
              GULIR KE BAWAH <span>↓</span>
            </a>
          </div>
        </section>

        <div className="ticker" aria-hidden="true">
          <div>
            {Array.from({ length: 4 }, (_, i) => (
              <span key={i}>
                PESAN ANONIM <b>✳</b> CERITA JUJUR <b>✳</b> JADI DIRIMU <b>✳</b>
              </span>
            ))}
          </div>
        </div>

        <section id="fitur" className="features-section dark-section section-grid section-space">
          <div className="page-width">
            <div className="section-heading centered">
              <SectionLabel color="pink">KENALAN DULU, YUK!</SectionLabel>
              <h2>
                Pesan sederhana.
                <br />
                <span>Cara seru buat cerita.</span>
              </h2>
              <p>Semua yang kamu butuhkan, dalam satu aplikasi.</p>
            </div>
            <div className="feature-grid">
              {features.map((feature) => (
                <article className="feature-card" key={feature.title}>
                  <div className="feature-card-top">
                    <span className={`feature-icon icon-${feature.color}`}>
                      <Icon name={feature.icon} size={29} />
                    </span>
                    <span className="card-number">{feature.number} /</span>
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                  <span className={`card-dot dot-${feature.color}`} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="cara-kerja" className="how-section section-grid section-space">
          <div className="page-width">
            <div className="section-heading centered">
              <SectionLabel color="orange">NGGAK PAKE RIBET</SectionLabel>
              <h2>
                Tiga langkah.
                <br />
                <span>Cerita pun dimulai.</span>
              </h2>
            </div>
            <div className="steps-grid">
              <article className="step">
                <div className="step-illustration illustration-one">
                  <div className="mini-profile">
                    <span className="mini-avatar">
                      <Icon name="users" size={26} />
                    </span>
                    <b>solvzie.fess/kamu</b>
                    <span className="mini-link">
                      <Icon name="link" size={14} /> Link kamu siap!
                    </span>
                  </div>
                  <span className="step-bubble">01</span>
                  <span className="mini-spark" aria-hidden="true">
                    ✦
                  </span>
                </div>
                <h3>Buat Link</h3>
                <p>
                  Buat link pesan anonim milikmu
                  <br className="desktop-break" /> di solvzie.fess.
                </p>
              </article>
              <article className="step">
                <div className="step-illustration illustration-two">
                  <div className="mini-share">
                    <span>LINK PRIBADIMU</span>
                    <b>solvzie.fess/kamu</b>
                    <div>
                      <span>Bagikan link</span>
                      <Icon name="arrow" size={19} />
                    </div>
                  </div>
                  <span className="step-bubble">02</span>
                  <svg className="share-doodle" viewBox="0 0 60 60" aria-hidden="true">
                    <path
                      d="m5 49 45-34-6 27M22 12l28 3"
                      fill="none"
                      stroke="#124A5E"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3>Bagikan link</h3>
                <p>
                  Taruh link di bio atau story
                  <br className="desktop-break" /> dan ajak teman mengirim pesan.
                </p>
              </article>
              <article className="step">
                <div className="step-illustration illustration-three">
                  <div className="mini-message">
                    <span>
                      <Icon name="message" size={15} /> PESAN UNTUKMU
                    </span>
                    <b>seneng bisa kenal kamu!</b>
                    <span className="message-heart">♡</span>
                  </div>
                  <span className="step-bubble">03</span>
                  <span className="mini-spark" aria-hidden="true">
                    ✦
                  </span>
                </div>
                <h3>Terima pesan</h3>
                <p>
                  Buka inbox, pilih favoritmu,
                  <br className="desktop-break" /> lalu bagikan jadi story.
                </p>
              </article>
            </div>
            <div className="privacy-card">
              <div className="privacy-icon">
                <Icon name="shield" size={58} />
              </div>
              <div>
                <span className="small-caps">IDENTITAS RAHASIA, CERITA TETAP BERMAKNA.</span>
                <h3>
                  100% anonim, <span>100% dari hati.</span>
                </h3>
                <p>Nama pengirim tidak ditampilkan. Biar pesannya yang bicara.</p>
              </div>
              <span className="privacy-heart" aria-hidden="true">
                ♡
              </span>
            </div>
          </div>
        </section>

        <section id="instal" className="install-section dark-section section-grid section-space">
          <div className="page-width install-layout">
            <div className="install-copy">
              <SectionLabel color="mint">SATU UNDUHAN LAGI</SectionLabel>
              <h2>
                Siap di HP-mu.
                <br />
                <span>Siap terima cerita.</span>
              </h2>
              <p>
                Pasang solvzie.fess di Android kamu.
                <br />
                Ikuti langkah singkat di samping, ya!
              </p>
              <Download className="button-purple install-download">
                <span>
                  Unduh APK <span className="download-details">· versi 1.0 · sekitar 25 MB</span>
                </span>
              </Download>
              <span className="install-note">
                <Icon name="android" size={16} /> Untuk perangkat Android
              </span>
              <Fish className="sticker install-fish" />
            </div>
            <div className="install-card">
              <span className="install-card-label">PANDUAN INSTAL</span>
              {[
                {
                  title: "Unduh file APK",
                  text: "Ketuk tombol Unduh APK dan tunggu sampai unduhan selesai.",
                },
                {
                  title: "Izinkan instal dari sumber tidak dikenal",
                  text: "Buka pengaturan perangkat, lalu izinkan instalasi dari sumber unduhanmu.",
                },
                {
                  title: "Ketuk Instal lalu buka",
                  text: "Selesaikan instalasi, buka aplikasinya, dan mulai buat link-mu.",
                },
              ].map((item, i) => (
                <div className="install-step" key={item.title}>
                  <span className={`install-number number-${i}`}>{i + 1}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}
              <div className="install-tip">
                <Icon name="shield" size={18} />
                <p>Nama menu pengaturan bisa berbeda di setiap perangkat Android.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="faq-section section-grid section-space">
          <div className="page-width faq-layout">
            <div className="section-heading">
              <SectionLabel color="pink">MASIH PENASARAN?</SectionLabel>
              <h2>
                Tanya dulu.
                <br />
                <span>Nggak apa-apa.</span>
              </h2>
              <p>
                Ini yang sering ditanyakan
                <br />
                sebelum cerita dimulai.
              </p>
              <div className="faq-doodle" aria-hidden="true">
                <span>?</span>
                <span>?</span>
                <Star color="#FFD166" />
              </div>
            </div>
            <div className="faq-list">
              {faqs.map((faq, i) => (
                <article
                  className={`faq-item ${openFaqs.includes(i) ? "is-open" : ""}`}
                  key={faq.question}
                >
                  <h3>
                    <button
                      id={`faq-question-${i}`}
                      aria-expanded={openFaqs.includes(i)}
                      aria-controls={`faq-answer-${i}`}
                      onClick={() =>
                        setOpenFaqs((previous) =>
                          previous.includes(i)
                            ? previous.filter((index) => index !== i)
                            : [...previous, i],
                        )
                      }
                    >
                      <span className="faq-index">0{i + 1}</span>
                      <span>{faq.question}</span>
                      <span className="faq-plus" aria-hidden="true">
                        {openFaqs.includes(i) ? "−" : "+"}
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`faq-answer-${i}`}
                    role="region"
                    aria-labelledby={`faq-question-${i}`}
                    hidden={!openFaqs.includes(i)}
                  >
                    <p>{faq.answer}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="closing-section dark-section section-grid">
          <div className="page-width">
            <div className="closing-card">
              <Star className="sticker closing-star" color="#FFD166" />
              <span className="closing-eyebrow">MUNGKIN ADA YANG INGIN BILANG SESUATU.</span>
              <h2>
                Siap terima pesan
                <br />
                <span>pertamamu?</span>
              </h2>
              <p>Buat link-mu. Bagikan. Biar cerita yang datang.</p>
              <Download className="button-purple" />
              <Fish className="sticker closing-fish" />
              <span className="closing-heart" aria-hidden="true">
                ♡
              </span>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer dark-section">
        <div className="page-width footer-inner">
          <a className="footer-brand" href="#beranda">
            <img src="/images/logo.jpeg" alt="Logo kucing solvzie.fess" />
            <span>
              powered by <b>solvzie.fess</b>
            </span>
          </a>
          <span className="footer-year">© 2026 solvzie.fess</span>
          <div className="footer-links">
            <button onClick={() => setNotice("privacy")}>
              Kebijakan privasi <span>↗</span>
            </button>
            <button onClick={() => setNotice("contact")}>
              Kontak <span>↗</span>
            </button>
          </div>
        </div>
      </footer>

      <dialog
        ref={dialog}
        className="notice-dialog"
        onCancel={() => setNotice(null)}
        onClose={() => setNotice(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setNotice(null);
        }}
      >
        <button className="dialog-close" onClick={() => setNotice(null)} aria-label="Tutup">
          ×
        </button>
        <span className="feature-icon icon-purple">
          <Icon
            name={notice === "download" ? "download" : notice === "privacy" ? "shield" : "message"}
            size={28}
          />
        </span>
        <h2>
          {notice === "download"
            ? "Tautan unduhan belum tersedia"
            : notice === "privacy"
              ? "Kebijakan privasi"
              : "Kontak"}
        </h2>
        <p>
          {notice === "download"
            ? "File APK resmi belum ditautkan ke halaman ini. Silakan kembali setelah tautan unduhan tersedia."
            : notice === "privacy"
              ? "Dokumen kebijakan privasi resmi belum ditambahkan ke halaman ini."
              : "Informasi kontak resmi belum ditambahkan ke halaman ini."}
        </p>
        <button className="button button-purple" onClick={() => setNotice(null)}>
          Mengerti <Icon name="check" size={18} />
        </button>
      </dialog>
    </>
  );
}
