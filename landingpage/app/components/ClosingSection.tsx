"use client";

import { DownloadButton } from "@/app/components/DownloadButton";
import { Fish, Star } from "@/app/components/Icons";

export function ClosingSection({
  onDownloadUnavailable,
}: {
  onDownloadUnavailable: () => void;
}) {
  return (
    <section className="closing-section dark-section section-grid">
      <div className="page-width">
        <div className="closing-card">
          <Star className="sticker closing-star" color="#FFD166" />
          <span className="closing-eyebrow">
            MUNGKIN ADA YANG INGIN BILANG SESUATU.
          </span>
          <h2>
            Siap terima pesan
            <br />
            <span>pertamamu?</span>
          </h2>
          <p>Buat link-mu. Bagikan. Biar cerita yang datang.</p>
          <DownloadButton
            className="button-purple"
            onUnavailable={onDownloadUnavailable}
          />
          <Fish className="sticker closing-fish" />
          <span className="closing-heart" aria-hidden="true">
            ♡
          </span>
        </div>
      </div>
    </section>
  );
}
