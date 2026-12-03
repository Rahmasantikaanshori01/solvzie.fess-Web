import { useEffect, useRef, useState } from "react";
import { getNgl, sendMessage, type NglProfile } from "../lib/api";
import { DOWNLOAD_APP_URL, MAX_MESSAGE_LENGTH } from "../lib/constants";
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
  const cardRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const suggestionIndex = useRef(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setStep(0);
    setMessage("");
    setSending(false);
    setSendError(null);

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

  function goTo(next: number) {
    setSendError(null);
    setStep(next);
    if (next === 0 && step === 2) setMessage("");
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function handleSend() {
    if (sending || !profile) return;
    const trimmed = message.trim();
    if (!trimmed || message.length > MAX_MESSAGE_LENGTH) return;

    setSending(true);
    setSendError(null);
    try {
      const result = await sendMessage(profile.slug, message);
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
                      <div className="message-preview">{message}</div>
                    )}
                  </div>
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
                    href={DOWNLOAD_APP_URL}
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
