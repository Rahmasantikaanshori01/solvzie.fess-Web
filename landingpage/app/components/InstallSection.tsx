"use client";

import { DownloadButton } from "@/app/components/DownloadButton";
import { Fish, Icon } from "@/app/components/Icons";
import { SectionLabel } from "@/app/components/SectionLabel";
import { INSTALL_STEPS } from "@/app/lib/data";

export function InstallSection({
  onDownloadUnavailable,
}: {
  onDownloadUnavailable: () => void;
}) {
  return (
    <section
      id="instal"
      className="install-section dark-section section-grid section-space"
    >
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
          <DownloadButton
            className="button-purple install-download"
            onUnavailable={onDownloadUnavailable}
          >
            <span>
              Unduh APK{" "}
              <span className="download-details">
                · versi 1.0 · sekitar 25 MB
              </span>
            </span>
          </DownloadButton>
          <span className="install-note">
            <Icon name="android" size={16} /> Untuk perangkat Android
          </span>
          <Fish className="sticker install-fish" />
        </div>
        <div className="install-card">
          <span className="install-card-label">PANDUAN INSTAL</span>
          {INSTALL_STEPS.map((item, i) => (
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
  );
}
