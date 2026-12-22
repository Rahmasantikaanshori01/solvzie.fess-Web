"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import type { Membership } from "@/app/lib/useDemoMembership";

const primary =
  "button button-purple !bg-[#563bb1] !text-sm !whitespace-normal text-center motion-reduce:hover:!transform-none";
const secondary =
  "button icon-purple !text-[#493e63] !text-sm !whitespace-normal text-center motion-reduce:hover:!transform-none";

export function MembershipPages({
  page,
  membership,
  hydrated = true,
  benefits,
  onExpire,
  mascot,
  crown,
  stars,
}: {
  page: "success" | "active" | "profile";
  membership: Membership | null;
  hydrated?: boolean;
  benefits: readonly string[];
  onExpire: () => void;
  mascot: ReactNode;
  crown: ReactNode;
  stars: ReactNode;
}) {
  const success = page === "success" && !!membership;
  const active = page === "active" && !!membership;
  const profile = page === "profile";
  const title = success
    ? "Pembayaran Berhasil!"
    : active
      ? "Selamat! Premium Kamu Aktif!"
      : profile
        ? "Profil Saya"
        : "Belum Ada Premium Aktif";
  const expiry = membership
    ? new Intl.DateTimeFormat("id-ID", {
        dateStyle: "long",
        timeStyle: "short",
      }).format(membership.expiresAt)
    : "";

  useEffect(() => {
    const previous = document.title;
    document.title = `${title} · solvzie.fess`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <main className="dark-section section-grid relative isolate min-h-[calc(100svh-120px)] overflow-hidden pt-[102px] pb-12 min-[801px]:pt-[145px]">
      <div className="page-width mx-auto max-w-[850px]">
        <header className="text-center">
          <span className="section-label label-mint">
            {page === "success"
              ? "PREMIUM PAYMENT"
              : profile
                ? "PROFILE"
                : "PREMIUM MEMBERSHIP"}
          </span>
          <div className="relative mx-auto grid h-[146px] max-w-[280px] place-items-center sm:h-[174px]">
            <div className="sticker left-0 top-4" aria-hidden="true">
              {stars}
            </div>
            <div
              className="sticker right-1 top-7 text-3xl text-[#ffd166]"
              aria-hidden="true"
            >
              ✦
            </div>
            <div
              className="absolute right-4 bottom-5 rotate-12 rounded-full bg-[#f9a8c4] px-2 font-sans text-lg font-bold text-dark-teal"
              aria-hidden="true"
            >
              ✳
            </div>
            {active ? (
              <div className="w-36 -rotate-8 sm:w-44">{crown}</div>
            ) : (
              <div className="w-36 sm:w-44">{mascot}</div>
            )}
            {success && (
              <div className="sticker -right-1 -top-3 w-16 rotate-12">
                {crown}
              </div>
            )}
          </div>
          <h1 className="font-sans text-[clamp(2.25rem,7vw,4.5rem)] leading-tight font-semibold tracking-tight text-balance drop-shadow-[0_4px_0_#082e4299]">
            {success ? (
              <>
                Pembayaran <span className="text-[#8be0ad]">Berhasil!</span>
              </>
            ) : active ? (
              <>
                Selamat!{" "}
                <span className="text-[#8be0ad]">Premium Kamu Aktif!</span>
              </>
            ) : (
              title
            )}
          </h1>
          <p className="mx-auto mt-3 max-w-[610px] text-sm leading-relaxed text-balance sm:text-base">
            {!hydrated
              ? "Memuat status membership..."
              : success
                ? "Yeay! Paket Premium kamu berhasil dibeli. Saatnya menikmati semua fitur eksklusif solvzie.fess!"
                : active
                  ? "Sekarang kamu bisa menikmati seluruh fitur eksklusif solvzie.fess."
                  : profile
                    ? "Lihat status paketmu atau uji kondisi kedaluwarsa."
                    : "Pilih paket di bagian Harga untuk mencoba alur pembelian demo."}
          </p>
          <span className="mt-4 inline-block rounded-full bg-[#ffd166] px-3 py-1.5 text-xs font-bold text-dark-teal">
            SIMULASI · TIDAK ADA TRANSAKSI NYATA
          </span>
        </header>

        <section
          className="feature-card mx-auto mt-6 max-w-[680px] !border-[var(--purple)] !p-4 !transform-none sm:mt-8 sm:!p-7"
          aria-labelledby="membership-details"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="membership-details" className="font-sans text-2xl font-semibold">
              {success ? "Detail Pembelian" : "Status Membership"}
            </h2>
            <span
              className={`${
                membership ? "icon-mint" : "icon-purple"
              } rounded-full px-3 py-1 text-xs font-bold`}
            >
              {membership ? "Premium Member" : "Paket Dasar"}
            </span>
          </div>
          <dl className="mt-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-3 gap-y-3 rounded-2xl border border-[#ddd1ea] bg-[#f3efff] p-4 text-sm">
            <dt>Paket</dt>
            <dd className="text-right font-bold">{membership?.title ?? "FREE"}</dd>
            <dt>Masa berlaku</dt>
            <dd className="text-right">
              {membership ? `${membership.days} hari` : "Selamanya"}
            </dd>
            {success && membership && (
              <>
                <dt>Metode pembayaran</dt>
                <dd className="text-right">{membership.method}</dd>
                <dt className="border-t border-[#ddd1ea] pt-2 font-bold">
                  Total pembayaran
                </dt>
                <dd className="border-t border-[#ddd1ea] pt-2 text-right font-bold text-[#563bb1]">
                  {membership.price}
                </dd>
              </>
            )}
            {!success && membership && (
              <>
                <dt>Berlaku sampai</dt>
                <dd className="text-right">{expiry}</dd>
              </>
            )}
          </dl>
          {active && (
            <ul role="list" className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="icon-mint grid size-6 shrink-0 place-items-center rounded-full font-bold"
                  >
                    ✓
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
          )}
          {profile && !membership && hydrated && (
            <p role="status" className="mt-4 !max-w-none !text-sm">
              Paket FREE sedang digunakan.
            </p>
          )}
          <div className="mt-5 grid gap-3 sm:flex sm:flex-wrap">
            <Link
              href={
                success
                  ? "/premium-aktif"
                  : active
                    ? "/profile"
                    : "/#harga"
              }
              className={primary}
            >
              {success ? "Lihat Premium Saya" : active ? "Oke" : "Lihat Harga"}
            </Link>
            {success && (
              <Link href="/#beranda" className={secondary}>
                Kembali ke Beranda
              </Link>
            )}
            {profile && membership && (
              <button type="button" className={secondary} onClick={onExpire}>
                Simulasikan Kedaluwarsa
              </button>
            )}
          </div>
          {profile && (
            <p className="mt-4 !max-w-none !text-sm">
              Status demo disimpan hanya di sesi tab ini.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
