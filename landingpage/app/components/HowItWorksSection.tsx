import { Icon } from "@/app/components/Icons";
import { SectionLabel } from "@/app/components/SectionLabel";

export function HowItWorksSection() {
  return (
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
              <svg
                className="share-doodle"
                viewBox="0 0 60 60"
                aria-hidden="true"
              >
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
                <span className="message-heart" aria-hidden="true">
                  ♡
                </span>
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
            <span className="small-caps">
              IDENTITAS RAHASIA, CERITA TETAP BERMAKNA.
            </span>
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
  );
}
