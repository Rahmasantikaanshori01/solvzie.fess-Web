"use client";

import Image from "next/image";
import { DownloadButton } from "@/app/components/DownloadButton";
import { Fish, Icon, Star } from "@/app/components/Icons";

export function HeroSection({
  onDownloadUnavailable,
}: {
  onDownloadUnavailable: () => void;
}) {
  return (
    <section id="beranda" className="hero section-grid">
      <div className="hero-inner page-width">
        <div className="hero-copy">
          <div className="hero-eyebrow">
            <span className="tiny-star" aria-hidden="true">
              ✦
            </span>{" "}
            PESAN KECIL, CERITA BESAR.
          </div>
          <div className="wordmark" aria-label="solvzie.fess">
            <span>
              so<span className="wordmark-pink">l</span>vz
              <span className="wordmark-pink">i</span>e
            </span>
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
            Buat link-mu, bagikan ke teman, lalu jadikan pesan favorit story
            Instagram.
          </p>
          <div className="hero-actions">
            <DownloadButton
              className="button-purple"
              onUnavailable={onDownloadUnavailable}
            />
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
            DARI INBOX KE STORY <span aria-hidden="true">↗</span>
          </div>
          <Star className="sticker hero-star" color="#F9A8C4" />
          <div className="phone">
            <div className="phone-screen">
              <Image
                src="/images/story-app.jpeg"
                alt="Contoh story solvzie.fess: pesan anonim untuk @jihan berbunyi terima kasih sudah jadi teman sekelas yang baik!"
                fill
                sizes="(max-width: 580px) 234px, 281px"
                priority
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
          <svg
            className="doodle-arrow"
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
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
          GULIR KE BAWAH <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}
