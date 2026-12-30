import { useEffect, useRef, useState } from "react";
import {
  getNgl,
  searchSongs,
  sendMessage,
  type NglProfile,
  type SongRequestPayload,
} from "../lib/api";
import { APP_DOWNLOAD_URL, MAX_MESSAGE_LENGTH } from "../lib/constants";
import {
  Avatar,
  CardDecorations,
  Fish,
  Icon,
  SiteShell,
  Star,
} from "../components/NglChrome";

const suggestions = [
  "to: kamu\nfrom: pengagum\nsemangat ujiannya!",
  "hai, cuma mau bilang… hari ini kamu keren banget. jangan lupa istirahat, ya!",
  "ada lagu yang selalu bikin aku ingat kamu: tentang kita yang belum sempat jadi cerita.",
  "kalau hari ini terasa berat, ingat ada seseorang yang diam-diam mendukungmu.",
];

export default function NglPage({ slug }: { slug: string }) {
  const [profile, setProfile] = useState<NglProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [songOpen, setSongOpen] = useState(false);
  const [songQuery, setSongQuery] = useState("");
  const [songResults, setSongResults] = useState<SongRequestPayload[]>([]);
  const [songSearching, setSongSearching] = useState(false);
  const [songTitle, setSongTitle] = useState("");
  const [songArtist, setSongArtist] = useState("");
  const [selectedSongMeta, setSelectedSongMeta] =
    useState<SongRequestPayload | null>(null);
  const cardRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const suggestionIndex = useRef(0);

  function resetSongRequest() {
    setSongOpen(false);
    setSongQuery("");
    setSongResults([]);
    setSongSearching(false);
    setSongTitle("");
    setSongArtist("");
    setSelectedSongMeta(null);
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    setStep(0);
    setMessage("");
    setSending(false);
    setSendError(null);
    resetSongRequest();

    getNgl(slug)
      .then((result) => {
        if (!active) return;
        setProfile(result);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setProfile(null);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!profile?.songRequestEnabled || !songOpen) {
      setSongResults([]);
      setSongSearching(false);
      return;
    }

    const trimmed = songQuery.trim();
    if (trimmed.length < 2) {
      setSongResults([]);
      setSongSearching(false);
      return;
    }

    const controller = new AbortController();
    setSongSearching(true);
    const timer = window.setTimeout(() => {
      void searchSongs(trimmed, controller.signal)
        .then((items) => {
          if (!controller.signal.aborted) {
            setSongResults(items);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setSongSearching(false);
          }
        });
    }, 350);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [profile?.songRequestEnabled, songOpen, songQuery]);

  const activeSongRequest: SongRequestPayload | null = (() => {
    if (!profile?.songRequestEnabled) return null;
    const trimmedTitle = songTitle.trim();
    if (!trimmedTitle) return null;
    if (
      selectedSongMeta &&
      selectedSongMeta.title.trim() === trimmedTitle &&
      selectedSongMeta.artist.trim() === songArtist.trim()
    ) {
      return selectedSongMeta;
    }
    return {
      title: trimmedTitle,
      artist: songArtist.trim(),
    };
  })();

  function goTo(next: number) {
    setSendError(null);
    setStep(next);
    if (next === 0 && step === 2) {
      setMessage("");
      resetSongRequest();
    }
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function handleSend() {
    if (sending || !profile) return;
    const trimmed = message.trim();
    if (!trimmed || message.length > MAX_MESSAGE_LENGTH) return;

    setSending(true);
    setSendError(null);
    try {
      const result = await sendMessage(
        profile.slug,
        message,
        activeSongRequest,
      );
      if (!result.ok) {
        setSendError(result.error ?? "Gagal mengirim pesan.");
        return;
      }
      goTo(2);
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <SiteShell>
        <div className="content-area">
          <div className="card-surround">
            <CardDecorations />
            <section className="message-panel state-0" aria-live="polite">
              <div className="section-label">
                MEMUAT
                <span>
                  <Icon name="spark" size={15} />
                </span>
              </div>
              <div className="dashed-content">
                <div className="form-heading">
                  <span className="eyebrow">SEDANG MENYIAPKAN HALAMAN</span>
                  <h1>
                    Sebentar
                    <br />
                    <span>ya...</span>
                  </h1>
                  <p>Mengambil profil @{slug}.</p>
                </div>
              </div>
              <div className="panel-bottom">
                <span className="little-dot" />
                100% anonim. 100% dari hati.
                <span className="little-dot" />
              </div>
            </section>
            <Star className="card-star floating" />
          </div>
          <p className="below-card">
            <Icon name="lock" size={13} />
            Tanpa nama. Tanpa dihakimi. Jadi diri sendiri.
          </p>
        </div>
      </SiteShell>
    );
  }

  if (!profile) {
    return (
      <SiteShell>
        <div className="content-area">
          <div className="card-surround">
            <CardDecorations />
            <section className="message-panel state-0" aria-live="polite">
              <div className="section-label">
                TIDAK DITEMUKAN
                <span>
                  <Icon name="spark" size={15} />
                </span>
              </div>
              <div className="dashed-content">
                <div className="form-heading">
                  <span className="eyebrow">PROFIL TIDAK TERSEDIA</span>
                  <h1>
                    NGL tidak
                    <br />
                    <span>ditemukan.</span>
                  </h1>
                  <p>Akun @{slug} belum tersedia atau link yang kamu buka salah.</p>
                  <span className="heading-spark">
                    <Icon name="spark" size={37} />
                  </span>
                </div>
              </div>
              <div className="panel-bottom">
                <span className="little-dot" />
                100% anonim. 100% dari hati.
                <span className="little-dot" />
              </div>
            </section>
            <Star className="card-star floating" />
          </div>
          <p className="below-card">
            <Icon name="lock" size={13} />
            Tanpa nama. Tanpa dihakimi. Jadi diri sendiri.
          </p>
        </div>
      </SiteShell>
    );
  }

  if (!profile.active) {
    return (
      <SiteShell>
        <div className="content-area">
          <div className="card-surround">
            <CardDecorations />
            <section className="message-panel state-0" aria-live="polite">
              <div className="section-label">
                LINK NONAKTIF
                <span>
                  <Icon name="spark" size={15} />
                </span>
              </div>
              <div className="dashed-content">
                <div className="form-heading">
                  <span className="eyebrow">SEDANG DITUTUP SEMENTARA</span>
                  <h1>
                    Link belum
                    <br />
                    <span>menerima pesan.</span>
                  </h1>
                  <p>Pemilik @{profile.slug} menonaktifkan link ini untuk sementara.</p>
                  <span className="heading-spark">
                    <Icon name="spark" size={37} />
                  </span>
                </div>
              </div>
              <div className="panel-bottom">
                <span className="little-dot" />
                100% anonim. 100% dari hati.
                <span className="little-dot" />
              </div>
            </section>
            <Star className="card-star floating" />
          </div>
          <p className="below-card">
            <Icon name="lock" size={13} />
            Tanpa nama. Tanpa dihakimi. Jadi diri sendiri.
          </p>
        </div>
      </SiteShell>
    );
  }

  const handle = `@${profile.slug}`;
  const isMessageValid = message.trim().length > 0 && message.length <= MAX_MESSAGE_LENGTH;

  return (
    <SiteShell>
      <div className="content-area">
        <nav className="steps" aria-label="Tahapan kirim pesan">
          {["TULIS PESAN", "PRATINJAU", "TERKIRIM"].map((label, i) => (
            <div
              key={label}
              className={`step ${step === i ? "current" : ""} ${step > i ? "completed" : ""}`}
              aria-current={step === i ? "step" : undefined}
            >
              <span>{step > i ? <Icon name="check" size={12} /> : `0${i + 1}`}</span>
              <span>{label}</span>
              {i < 2 && <i />}
            </div>
          ))}
        </nav>

        <div className="card-surround">
          <CardDecorations />

          <section className={`message-panel state-${step}`} ref={cardRef} aria-live="polite">
            <div className="section-label">
              {step === 0
                ? "KIRIM PESAN KE"
                : step === 1
                  ? "CEK DULU, YUK!"
                  : "YEAY, SUDAH SAMPAI!"}
              <span>{step === 0 ? handle : <Icon name="spark" size={15} />}</span>
            </div>
            <div className="dashed-content">
              {step < 2 ? (
                <>
                  <div className="form-heading">
                    <span className="eyebrow">
                      {step === 0 ? "RUANG KECIL BUAT CERITA BESAR" : "SATU LANGKAH LAGI"}
                    </span>
                    <h1>
                      {step === 0 ? (
                        <>
                          Ada pesan
                          <br />
                          buat <span>{handle}?</span>
                        </>
                      ) : (
                        <>
                          Pratinjau
                          <br />
                          <span>pesanmu.</span>
                        </>
                      )}
                    </h1>
                    <p>{step === 0 ? "Mau bilang apa hari ini?" : "Sudah pas? Kirim tanpa nama."}</p>
                    <span className="heading-spark">
                      <Icon name="spark" size={37} />
                    </span>
                  </div>
                  <div className="message-card">
                    <div className="profile">
                      <Avatar src={profile.avatar} alt={profile.name} />
                      <div>
                        <strong>{handle}</strong>
                        <p>kirimi aku pesan anonim!</p>
                      </div>
                      <span className="profile-star">
                        <Icon name="spark" size={22} />
                      </span>
                    </div>
                    {step === 0 ? (
                      <div className="message-input-wrap">
                        <label className="sr-only" htmlFor="anonymous-message">
                          Pesan anonim untuk {handle}
                        </label>
                        <textarea
                          ref={inputRef}
                          id="anonymous-message"
                          value={message}
                          onChange={(e) => setMessage(e.target.value.slice(0, MAX_MESSAGE_LENGTH))}
                          maxLength={MAX_MESSAGE_LENGTH}
                          placeholder={"to: kamu\nfrom: pengagum\nsemangat ujiannya!"}
                        />
                        <div className="input-bottom">
                          <span className={message.length === MAX_MESSAGE_LENGTH ? "limit-reached" : ""}>
                            {message.length}
                            <span>/{MAX_MESSAGE_LENGTH}</span>
                          </span>
                          <button
                            type="button"
                            className="dice-button"
                            aria-label="Buat pesan acak"
                            title="Bingung? Coba pesan acak"
                            onClick={() => {
                              setMessage(suggestions[suggestionIndex.current % suggestions.length]);
                              suggestionIndex.current++;
                              inputRef.current?.focus();
                            }}
                          >
                            <Icon name="dice" size={20} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="message-preview">{message}</div>
                        {activeSongRequest && (
                          <div className="song-preview-card">
                            <span className="song-preview-icon" aria-hidden="true">
                              <Icon name="music" size={16} />
                            </span>
                            <div className="song-preview-meta">
                              <small>REQUEST LAGU</small>
                              <strong>{activeSongRequest.title}</strong>
                              {activeSongRequest.artist && (
                                <span>{activeSongRequest.artist}</span>
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                  {step === 0 && profile.songRequestEnabled && (
                    <div className="song-request-box">
                      <div className="song-request-head">
                        <span className="song-request-title">
                          <Icon name="music" size={14} />
                          Request Lagu
                        </span>
                        <button
                          type="button"
                          className="song-request-toggle"
                          onClick={() => {
                            if (songOpen || activeSongRequest) {
                              resetSongRequest();
                            } else {
                              setSongOpen(true);
                            }
                          }}
                        >
                          {songOpen || activeSongRequest ? "Hapus lagu" : "+ Tambah lagu"}
                        </button>
                      </div>

                      {activeSongRequest && !songOpen && (
                        <div className="song-selected-pill">
                          <Icon name="music" size={13} />
                          <span>
                            {activeSongRequest.title}
                            {activeSongRequest.artist
                              ? ` — ${activeSongRequest.artist}`
                              : ""}
                          </span>
                          <button
                            type="button"
                            className="song-clear-btn"
                            aria-label="Hapus lagu terpilih"
                            onClick={resetSongRequest}
                          >
                            <Icon name="close" size={13} />
                          </button>
                        </div>
                      )}

                      {songOpen && (
                        <div className="song-request-fields">
                          <input
                            type="search"
                            className="song-input"
                            value={songQuery}
                            onChange={(e) => setSongQuery(e.target.value)}
                            placeholder="Cari judul lagu atau artis..."
                            aria-label="Cari lagu"
                          />
                          {songSearching && (
                            <p className="song-status-text">Mencari lagu...</p>
                          )}
                          {!songSearching && songResults.length > 0 && (
                            <ul className="song-results-list" role="listbox" aria-label="Hasil pencarian lagu">
                              {songResults.map((item, idx) => (
                                <li key={`${item.title}-${item.artist}-${idx}`}>
                                  <button
                                    type="button"
                                    className="song-result-item"
                                    onClick={() => {
                                      setSongTitle(item.title);
                                      setSongArtist(item.artist);
                                      setSelectedSongMeta(item);
                                      setSongQuery("");
                                      setSongResults([]);
                                      setSongOpen(false);
                                    }}
                                  >
                                    <span className="song-result-thumb" aria-hidden="true">
                                      {item.thumbnail ? (
                                        <img src={item.thumbnail} alt="" />
                                      ) : (
                                        <Icon name="music" size={14} />
                                      )}
                                    </span>
                                    <span className="song-result-text">
                                      <strong>{item.title}</strong>
                                      <span>
                                        {item.artist || "Artis tidak diketahui"}
                                        {item.duration ? ` • ${item.duration}` : ""}
                                      </span>
                                    </span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                          <div className="song-manual-grid">
                            <input
                              type="text"
                              className="song-input"
                              maxLength={150}
                              value={songTitle}
                              onChange={(e) => {
                                setSongTitle(e.target.value);
                                setSelectedSongMeta(null);
                              }}
                              placeholder="Judul lagu *"
                              aria-label="Judul lagu"
                            />
                            <input
                              type="text"
                              className="song-input"
                              maxLength={150}
                              value={songArtist}
                              onChange={(e) => {
                                setSongArtist(e.target.value);
                                setSelectedSongMeta(null);
                              }}
                              placeholder="Artis / Penyanyi"
                              aria-label="Artis atau penyanyi"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <p className="anonymous-note">
                    <Icon name="lock" size={12} />
                    {step === 0 ? "anonymous q&a" : "Identitasmu tetap jadi rahasia."}
                  </p>
                  {sendError && <p className="submit-error">{sendError}</p>}
                  <button
                    type="button"
                    className="primary-button"
                    disabled={!isMessageValid || sending}
                    onClick={() => {
                      if (step === 0) {
                        goTo(1);
                      } else {
                        void handleSend();
                      }
                    }}
                  >
                    {step === 0 ? "Next" : "Kirim"}
                    <Icon name="arrow" size={20} />
                  </button>
                  {step === 1 && (
                    <button
                      type="button"
                      className="outline-button"
                      disabled={sending}
                      onClick={() => goTo(0)}
                    >
                      Edit pesan
                    </button>
                  )}
                  {step === 0 && <p className="kindness-note">Bebas cerita, tetap jaga perasaan.</p>}
                </>
              ) : (
                <div className="success-content">
                  <div className="success-check">
                    <Icon name="check" size={48} />
                    <span className="check-spark one">+</span>
                    <span className="check-spark two">+</span>
                  </div>
                  <span className="eyebrow">SATU PESAN, SATU SENYUM BARU</span>
                  <h1>
                    Pesan
                    <br />
                    <span>terkirim!</span>
                  </h1>
                  <p>
                    Pesanmu masuk ke inbox <strong>{handle}.</strong>
                  </p>
                  <div className="success-divider">
                    <Icon name="spark" size={19} />
                  </div>
                  <button type="button" className="primary-button" onClick={() => goTo(0)}>
                    Kirim pesan lagi
                    <Icon name="arrow" />
                  </button>
                  <a
                    className="outline-button"
                    href={APP_DOWNLOAD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Download aplikasi
                  </a>
                  <Fish className="success-fish floating" />
                </div>
              )}
            </div>
            <div className="panel-bottom">
              <span className="little-dot" />
              100% anonim. 100% dari hati.
              <span className="little-dot" />
            </div>
          </section>
          <Star className="card-star floating" />
        </div>
        <p className="below-card">
          <Icon name="lock" size={13} />
          Tanpa nama. Tanpa dihakimi. Jadi diri sendiri.
        </p>
      </div>
    </SiteShell>
  );
}
