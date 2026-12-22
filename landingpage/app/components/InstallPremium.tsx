"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { DownloadButton } from "@/app/components/DownloadButton";
import { Footer } from "@/app/components/Footer";
import { Fish, Star } from "@/app/components/Icons";
import { Navbar } from "@/app/components/Navbar";
import { NoticeDialog } from "@/app/components/NoticeDialog";
import { SectionLabel } from "@/app/components/SectionLabel";
import type { NoticeKind } from "@/app/lib/config";

const INSTALL_PREMIUM_STEPS = [
  "Pilih paket Premium.",
  "Bayar di aplikasi.",
  "Nikmati benefit setelah pembayaran terverifikasi.",
] as const;

export function InstallPremium() {
  const [notice, setNotice] = useState<NoticeKind | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <>
      <Navbar
        basePath="/"
        onDownloadUnavailable={() => setNotice("download")}
      />
      <main className="dark-section section-grid overflow-hidden pt-[96px] pb-8 sm:pt-[128px] sm:pb-12 min-[801px]:pt-[148px]">
        <div className="page-width max-w-[1040px] max-sm:!w-[calc(100%-2rem)]">
          <header className="relative mx-auto max-w-[800px] text-center">
            <SectionLabel color="mint">PREMIUM MEMBERSHIP</SectionLabel>
            <h1 className="font-sans text-[clamp(2rem,9vw,2.75rem)] leading-[1.05] font-semibold tracking-tight text-balance drop-shadow-[0_5px_0_#082e4299] sm:text-[clamp(2.75rem,5.6vw,4.8rem)]">
              Premium Lebih Seru{" "}
              <span className="text-[#8be0ad]">di Aplikasi!</span>
            </h1>
            <svg
              className="mx-auto mt-3 h-3 w-24"
              viewBox="0 0 96 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 9Q30 1 55 3L46 8Q65 4 93 7"
                stroke="#ffd166"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </header>

          <section
            aria-labelledby="install-premium-title"
            className="feature-card mx-auto mt-5 grid items-center gap-4 !border-[var(--purple)] !p-3.5 !transform-none sm:mt-9 sm:gap-6 sm:!p-7 min-[800px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] min-[800px]:gap-9"
          >
            <div className="relative isolate grid min-h-[162px] place-items-center overflow-hidden rounded-[18px] border border-[#a0dcb8] bg-[#c6ebd6] bg-[radial-gradient(#1b5f7826_1px,transparent_1px)] bg-[size:16px_16px] sm:min-h-[220px] min-[800px]:h-full min-[800px]:min-h-[350px]">
              <div
                className="pointer-events-none absolute inset-0"
                aria-hidden="true"
              >
                <Star className="sticker top-[15%] left-[10%] w-12 -rotate-12 drop-shadow-[3px_4px_0_#124a5e40] sm:w-16" />
                <Star
                  className="sticker right-[13%] bottom-[14%] w-8 rotate-12 [animation-delay:-2s]"
                  color="#A78BFA"
                />
                <Fish className="sticker bottom-[14%] left-[8%] w-16 -rotate-18 [animation-delay:-3s] sm:w-24" />
                <span className="absolute top-[20%] right-[14%] font-sans text-3xl text-[#563bb1]">
                  ✦
                </span>
              </div>
              <div className="relative grid aspect-[9/15] w-[76px] -rotate-9 place-items-center rounded-[17px] border-[4px] border-[#124a5e] bg-[#1b5f78] shadow-[6px_8px_0_#124a5e66] sm:w-[108px] sm:rounded-[21px] sm:border-[5px] min-[800px]:w-[153px]">
                <span
                  aria-hidden="true"
                  className="absolute top-2 h-1.5 w-9 rounded-full bg-[#124a5e]"
                />
                <div className="grid w-[84%] place-items-center gap-2">
                  {logoFailed ? (
                    <span className="grid aspect-square w-full place-items-center rounded-full bg-[#fffdf7] font-sans text-xl font-bold text-dark-teal">
                      sf
                    </span>
                  ) : (
                    <Image
                      src="/images/logo.jpeg"
                      alt="Maskot kucing solvzie.fess"
                      width={110}
                      height={110}
                      onError={() => setLogoFailed(true)}
                      className="aspect-square w-full rounded-full border-2 border-white object-cover"
                      priority
                    />
                  )}
                  <span className="rounded-full bg-[#c2b4ff] px-1.5 py-0.5 font-sans text-xs font-bold text-[#493e63] sm:px-2.5 sm:py-1">
                    PREMIUM
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="absolute -right-7 top-6 rotate-12 rounded-[12px] border-2 border-white bg-[#f9a8c4] px-2.5 py-1 font-sans text-xl font-bold leading-none text-dark-teal shadow-[2px_3px_0_#124a5e55]"
                >
                  ♡
                </span>
              </div>
            </div>

            <div className="min-w-0 py-1">
              <h2
                id="install-premium-title"
                className="font-sans text-[clamp(1.7rem,3.4vw,2.85rem)] leading-tight font-semibold text-balance"
              >
                Mulai Premium dari Aplikasi!
              </h2>
              <p className="mt-2 !max-w-none !text-sm">
                Paket WEEK dan MONTH hanya bisa dibeli di aplikasi solvzie.fess.
              </p>
              <ol className="mt-3 grid gap-2 text-sm leading-relaxed sm:mt-4 sm:gap-3">
                {INSTALL_PREMIUM_STEPS.map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={`install-number number-${index} !size-7 !text-base`}
                    >
                      {index + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-4 grid justify-items-stretch gap-1 min-[800px]:mt-5 min-[800px]:justify-items-start">
                <DownloadButton
                  className="button-purple !bg-[#563bb1] !px-3 !text-sm !whitespace-normal text-center"
                  onUnavailable={() => setNotice("download")}
                >
                  Unduh Aplikasi Sekarang
                </DownloadButton>
                <Link
                  href="/#harga"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-2 text-sm font-bold text-[#493e63] sm:justify-start"
                >
                  <span aria-hidden="true">←</span> Kembali ke Pricing
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer basePath="/" onOpenNotice={setNotice} />
      <NoticeDialog notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}
