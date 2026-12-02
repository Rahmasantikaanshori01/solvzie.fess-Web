import { CardDecorations, Icon, SiteShell, Star } from "../components/NglChrome";

export default function NotFoundPage() {
  return (
    <SiteShell>
      <div className="content-area">
        <div className="card-surround">
          <CardDecorations />
          <section className="message-panel state-0" aria-live="polite">
            <div className="section-label">
              HALAMAN 404
              <span>
                <Icon name="spark" size={15} />
              </span>
            </div>
            <div className="dashed-content">
              <div className="form-heading">
                <span className="eyebrow">HALAMAN TIDAK TERSEDIA</span>
                <h1>
                  Halaman tidak
                  <br />
                  <span>ditemukan.</span>
                </h1>
                <p>Periksa kembali tautan yang kamu buka.</p>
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
