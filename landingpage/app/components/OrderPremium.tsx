"use client";

import { useEffect, useId, type ReactNode } from "react";
import Link from "next/link";
import { PaymentMethods } from "@/app/components/PaymentMethods";

type Plan = { title: string; price: string; days: number };
type GlyphName = "check" | "calendar" | "arrow" | "back" | "lock";

function Glyph({ name }: { name: GlyphName }) {
  const paths: Record<GlyphName, string> = {
    check: "m5 12 4 4L19 6",
    calendar:
      "M5 5h14a2 2 0 0 1 2 2v12H3V7a2 2 0 0 1 2-2Zm2-2v4m10-4v4M3 10h18m-13 5h2m4 0h2",
    arrow: "M4 12h15m-6-6 6 6-6 6",
    back: "M20 12H5m6 6-6-6 6-6",
    lock: "M5 10h14v11H5zm3 0V7a4 4 0 1 1 8 0v3m-4 5v2",
  };
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

type OrnamentName = "megafon" | "mahkota" | "konsol" | "awan" | "tag";

export function Ornament({
  name,
  className,
}: {
  name: OrnamentName;
  className?: string;
}) {
  const id = useId();
  const palettes: Record<OrnamentName, string[]> = {
    megafon: ["#e9dcff", "#9270f5", "#5036a0"],
    mahkota: ["#fff2ab", "#ffd166", "#e59836"],
    konsol: ["#e9dcff", "#a288ff", "#5734a0"],
    awan: ["#ffffff", "#e6fff4", "#8be0ad"],
    tag: ["#ffe6ef", "#f9a8c4", "#c9709b"],
  };
  const shapes: Record<OrnamentName, ReactNode> = {
    megafon: (
      <>
        <path d="M41 61 48 88Q50 95 61 92L69 89 62 57Z" />
        <path d="M23 38 60 35 99 14V92L60 70 23 67Q11 53 23 38Z" />
        <ellipse cx="100" cy="53" rx="16" ry="39" fill="#fffdf7" />
        <ellipse cx="103" cy="53" rx="9" ry="27" fill="#7450d0" stroke="none" />
        <path d="M29 46h15m84 0 13-5m-12 21 10 5" fill="none" />
      </>
    ),
    mahkota: (
      <>
        <path d="M25 40 50 56 75 22 100 56 126 40 118 87Q75 101 33 87Z" />
        <path d="M37 79q37 9 77 0" fill="none" />
        <circle cx="24" cy="36" r="8" />
        <circle cx="75" cy="21" r="9" />
        <circle cx="126" cy="36" r="8" />
        <path d="m75 56 9 9-9 9-9-9Z" fill="#f9a8c4" />
      </>
    ),
    konsol: (
      <>
        <rect x="11" y="19" width="128" height="79" rx="28" />
        <rect x="44" y="30" width="62" height="55" rx="12" fill="#124a5e" />
        <path d="M24 58h14m-7-7v14" stroke="#563bb1" strokeWidth="5" />
        <circle cx="119" cy="52" r="5" fill="#f9a8c4" />
        <circle cx="126" cy="67" r="5" fill="#8be0ad" />
        <path
          d="m57 63 10-13 9 10 9-14 10 17Z"
          fill="#88deb0"
          stroke="none"
        />
        <path d="M23 41q2-8 11-10" fill="none" />
      </>
    ),
    awan: (
      <path d="M33 86C7 85 7 51 32 49c3-22 32-25 44-8 12-27 50-19 52 10 22 8 18 35-5 35Z" />
    ),
    tag: (
      <>
        <path d="M27 55 73 15 118 18 123 60 76 104Q70 110 63 104L26 67Q20 61 27 55Z" />
        <circle cx="102" cy="37" r="9" fill="#fffdf7" />
        <path d="m40 57 28-24" fill="none" />
      </>
    ),
  };

  return (
    <svg viewBox="0 0 150 116" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x2=".25" y2="1">
          {palettes[name].map((color, index) => (
            <stop key={color} offset={index * 0.5} stopColor={color} />
          ))}
        </linearGradient>
      </defs>
      <g
        fill={`url(#${id})`}
        stroke="#fffdf7"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {shapes[name]}
      </g>
    </svg>
  );
}

export function Mascot() {
  return (
    <svg
      viewBox="0 0 270 252"
      className="mx-auto w-full max-w-[244px] drop-shadow-[0_6px_0_#124a5e24]"
      role="img"
      aria-label="Maskot kucing putih solvzie.fess menggigit ikan turquoise"
    >
      <ellipse cx="132" cy="220" rx="83" ry="12" fill="#124a5e" opacity=".12" />
      <g
        fill="#fffdfb"
        stroke="#124a5e"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M175 195q34-2 41-33 5-15 15-9 9 5 2 22-15 40-54 38Z" />
        <path d="M93 169q-18 19-13 34-7 9 3 15 11 5 34-1 13 4 31 0 23 5 34-3 9-7 1-15 2-17-16-31Z" />
        <path d="M48 123q3-13 13-25-1-34 10-49 11-15 42 16 25-3 47 7 40-23 51-8 10 14-2 48 15 21 8 42-10 29-59 34-49 3-79-9-39-15-31-56Z" />
      </g>
      <path
        d="M72 92q1-20 7-32 9-2 24 19-18 5-31 13Zm104-12q21-14 27-9 5 11-3 30-11-13-24-21Z"
        fill="#f9b5cb"
      />
      <path
        d="M70 164q22 12 62 13 38 1 65-13-13 16-48 19-51 3-79-19Z"
        fill="#fce5ed"
      />
      <g fill="#f9bfce">
        <ellipse cx="82" cy="130" rx="14" ry="10" transform="rotate(10 82 130)" />
        <ellipse
          cx="184"
          cy="144"
          rx="14"
          ry="10"
          transform="rotate(10 184 144)"
        />
      </g>
      <path
        d="m74 129 3-3m4 4 3-3m4 5 3-3m85 15 3-3m3 4 3-3m4 5 3-3"
        fill="none"
        stroke="#ea8faf"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <g fill="#124a5e">
        <circle cx="103" cy="119" r="10" />
        <circle cx="167" cy="128" r="10" />
        <ellipse cx="133" cy="124" rx="3.8" ry="2.8" />
      </g>
      <g fill="#fffdfb">
        <circle cx="106" cy="115" r="2.8" />
        <circle cx="166" cy="124" r="2.8" />
      </g>
      <path
        d="M53 113q-8-5-14-6m12 18q-8-2-15-1m14 11q-7 0-13 3m179-11q8-4 14-2m-14 12q8 0 14 4"
        fill="none"
        stroke="#124a5e"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g
        stroke="#124a5e"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M92 149q13-17 33-16 21 1 37 20 15-8 21-3 4 4-6 15 2 13-4 15-6 1-16-12-42 13-65-19Z"
          fill="#81ddd4"
        />
        <path d="M129 162q2 17 10 15 7-2 8-11" fill="#60cfc5" />
        <path d="m109 147 6 7m1-6-7 5" fill="none" strokeWidth="3" />
        <path
          d="M121 128q2 7 8 6 5-1 5-7 0 8 6 9 4 1 7-3"
          fill="none"
          strokeWidth="3.3"
        />
        <path
          d="M56 140q13-5 23 4 10 7 10 18-2 12-14 11-7 4-14 0-11 2-16-8-5-15 11-25Zm139 13q13-7 23 2 9 7 8 17-2 12-14 11-7 4-14 0-11 2-16-8-5-14 13-22Z"
          fill="#fffdfb"
        />
      </g>
      <path
        d="m60 171-1-6m15 7-1-6m123 15 1-6m14 8 2-6"
        fill="none"
        stroke="#124a5e"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M219 51a21 21 0 1 1 9 11l-12 4 3-12Z"
        fill="#fffdfb"
        stroke="#124a5e"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M238 55c-4-3-11-8-11-13 0-6 8-7 11-2 4-5 12-4 12 2 0 5-7 10-12 13Z"
        fill="#ec83ae"
      />
      <path
        d="M37 67v12m-6-6h12m202 29v10m-5-5h10"
        stroke="#4cbfb5"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

const clayShadow = "drop-shadow-[4px_7px_0_#082e4280]";
const panel =
  "feature-card !border-[var(--purple)] !p-4 !transform-none min-[375px]:!p-5 sm:!p-7";
const primary =
  "button button-purple !bg-[#563bb1] !px-3 !text-sm !whitespace-normal text-center sm:!px-5 motion-reduce:hover:!translate-y-0";

export function OrderPremium({
  plan,
  benefits,
  isPayment,
  label,
  stars,
  activePlan,
  onComplete,
  demoStorageError,
}: {
  plan?: Plan;
  benefits: readonly string[];
  isPayment: boolean;
  label: ReactNode;
  stars: ReactNode;
  activePlan?: string;
  onComplete: (method: string) => void;
  demoStorageError: boolean;
}) {
  const orderUrl = plan
    ? `/order-premium?paket=${plan.title.toLowerCase()}`
    : "/#harga";

  useEffect(() => {
    const originalTitle = document.title;
    document.title = `${isPayment && plan ? "Tahap Pembayaran" : "Order Premium"} · solvzie.fess`;
    return () => {
      document.title = originalTitle;
    };
  }, [isPayment, plan]);

  return (
    <main className="dark-section section-grid relative isolate min-h-screen overflow-hidden pt-[103px] pb-8 sm:pt-[126px] sm:pb-12 min-[801px]:pt-[150px]">
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 hidden min-[1180px]:block ${clayShadow}`}
      >
        <Ornament
          name="megafon"
          className="sticker top-[127px] left-[max(18px,calc(50%-635px))] w-[142px] -rotate-18"
        />
        <div className="sticker top-[274px] left-[max(22px,calc(50%-600px))] [animation-delay:-2s]">
          {stars}
        </div>
        <Ornament
          name="mahkota"
          className="sticker top-[135px] right-[max(21px,calc(50%-625px))] w-[126px] rotate-14 [animation-delay:-1s]"
        />
        <span className="sticker top-[264px] right-[max(49px,calc(50%-584px))] text-3xl text-[#c2b4ff]">
          ✦
        </span>
        <Ornament
          name="konsol"
          className="sticker bottom-16 left-[max(22px,calc(50%-630px))] w-[144px] -rotate-16 [animation-delay:-3s]"
        />
        <Ornament
          name="awan"
          className="sticker right-[max(15px,calc(50%-650px))] -bottom-5 w-[156px] [animation-delay:-4s]"
        />
        <span className="sticker right-[max(26px,calc(50%-624px))] bottom-[101px] rotate-12 rounded-full border-2 border-white bg-[#f9a8c4] px-4 py-2 font-sans text-xl font-semibold text-dark-teal">
          Good Vibes!
        </span>
      </div>

      <div className="page-width max-w-[940px] max-sm:!w-[calc(100%-2rem)]">
        <header className="text-center">
          <div className="relative inline-block">
            {isPayment && plan ? (
              <span className="section-label label-mint">PEMBAYARAN</span>
            ) : (
              label
            )}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 -left-9 -rotate-12 text-2xl text-[#ffd166] min-[1180px]:hidden"
            >
              ✦
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-3 -right-7 rotate-12 text-lg text-[#f9a8c4] min-[1180px]:hidden"
            >
              ✦
            </span>
          </div>
          <h1 className="font-sans text-[clamp(2.2rem,10vw,3.5rem)] leading-[1.05] font-semibold tracking-[-0.025em] text-balance drop-shadow-[0_5px_0_#082e4299] sm:text-[clamp(2.6rem,6.5vw,5rem)]">
            {isPayment && plan ? (
              <>
                Selesaikan <span className="text-[#8be0ad]">Pembayaran</span>
              </>
            ) : (
              <>
                Pilih Paket <span className="text-[#8be0ad]">Premium</span>
              </>
            )}
          </h1>
          <p className="mx-auto mt-3 max-w-[630px] text-sm leading-relaxed text-balance sm:mt-4 sm:text-base">
            {isPayment && plan
              ? "Pilih metode pembayaran dan selesaikan pembelian paket Premium-mu!"
              : "Dapatkan pengalaman terbaik dengan fitur Premium solvzie.fess!"}
          </p>
          <svg
            className="mx-auto mt-3 h-4 w-28"
            viewBox="0 0 112 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3 12Q31 1 65 4L55 10Q79 3 109 10"
              stroke="#ffd166"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </header>

        {plan && plan.title === activePlan ? (
          <section className={`${panel} mx-auto mt-8 max-w-xl text-center`}>
            <h2 className="font-sans text-2xl font-semibold">
              Paket {plan.title} sedang digunakan
            </h2>
            <Link href="/premium-aktif" className={`${primary} mt-4`}>
              Lihat Premium Saya
            </Link>
          </section>
        ) : plan && isPayment ? (
          <div className="relative">
            <div className="pointer-events-none absolute -right-[128px] bottom-3 hidden w-[112px] min-[1240px]:block">
              <Mascot />
            </div>
            <PaymentMethods
              plan={plan}
              orderUrl={orderUrl}
              panel={panel}
              primary={primary}
              onComplete={onComplete}
            />
            {demoStorageError && (
              <p role="alert" className="mt-3 text-sm">
                Penyimpanan sesi tidak tersedia. Izinkan penyimpanan di browser
                untuk melanjutkan simulasi.
              </p>
            )}
          </div>
        ) : plan ? (
          <>
            <section
              className={`${panel} mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-4 sm:mt-8 sm:grid-cols-[minmax(138px,0.8fr)_minmax(0,1.15fr)_minmax(108px,0.9fr)] sm:gap-5`}
              aria-labelledby="order-package-label"
            >
              <div className="grid min-w-0 justify-items-start gap-2.5 sm:h-full sm:content-center sm:justify-items-center sm:gap-3 sm:border-r sm:border-[#ddd1ea] sm:pr-4 sm:text-center">
                <div
                  id="order-package-label"
                  className="icon-purple rounded-full px-3 py-1.5 font-sans text-sm font-semibold text-[#493e63]"
                >
                  Paket yang Dipilih:
                </div>
                <strong className="icon-mint -rotate-3 rounded-full border border-dark-teal px-4 py-1 font-sans text-2xl font-semibold shadow-[3px_3px_0_#124a5e] sm:px-5 sm:py-1.5 sm:text-3xl">
                  {plan.title}
                </strong>
                <span className="inline-flex items-center gap-2 text-sm">
                  <Glyph name="calendar" /> {plan.days} hari
                </span>
              </div>
              <div className="col-span-2 row-start-2 border-t border-[#ddd1ea] pt-3.5 sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:border-0 sm:pt-0">
                <h2 className="mb-2.5 font-sans text-xl font-semibold sm:mb-3 sm:text-2xl">
                  Benefit Premium:
                </h2>
                <ul
                  role="list"
                  className="grid gap-2.5 text-sm leading-relaxed sm:gap-3"
                >
                  {benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5">
                      <span className="icon-mint grid size-6 shrink-0 place-items-center rounded-full">
                        <Glyph name="check" />
                      </span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="col-start-2 row-start-1 w-[clamp(96px,31vw,156px)] sm:col-start-3 sm:w-full">
                <Mascot />
              </div>
            </section>

            <section
              className={`${panel} mt-4 grid items-center gap-3.5 sm:mt-5 sm:grid-cols-2 sm:gap-4`}
              aria-label="Harga dan pembayaran"
            >
              <div className="flex items-center gap-3 border-b border-[#ddd1ea] pb-3 sm:border-r sm:border-b-0 sm:pb-0">
                <Ornament
                  name="tag"
                  className={`w-12 shrink-0 -rotate-8 sm:w-16 ${clayShadow}`}
                />
                <div>
                  <div className="text-sm">Harga Paket</div>
                  <strong className="font-sans text-[clamp(1.55rem,3.5vw,2.2rem)] leading-tight font-semibold">
                    {plan.price}
                  </strong>
                </div>
              </div>
              <Link href={`${orderUrl}&langkah=pembayaran`} className={`${primary} w-full`}>
                Lanjut ke Pembayaran <Glyph name="arrow" />
              </Link>
            </section>
          </>
        ) : (
          <section className={`${panel} mx-auto mt-8 max-w-xl text-center`}>
            <h2 className="font-sans text-2xl font-semibold">
              Belum ada paket yang dipilih
            </h2>
            <p className="mx-auto mt-2 !max-w-none !text-sm">
              Pilih WEEK atau MONTH dari bagian Harga untuk melihat ringkasannya.
            </p>
          </section>
        )}

        <div className="mt-5 grid justify-items-center gap-1 text-center text-sm leading-relaxed">
          {isPayment && plan && (
            <div className="w-14 min-[1240px]:hidden">
              <Mascot />
            </div>
          )}
          {plan && (
            <div className="inline-flex items-center gap-2">
              <Glyph name="lock" />{" "}
              {isPayment
                ? "Simulasi checkout frontend"
                : "Pembayaran aman dan terpercaya"}
            </div>
          )}
          {!isPayment && plan && <span>Tidak ada transaksi di halaman ini.</span>}
          {!isPayment || !plan ? (
            <Link
              href="/#harga"
              className="inline-flex min-h-11 items-center gap-2 font-bold underline underline-offset-4"
            >
              <Glyph name="back" /> Kembali ke Harga
            </Link>
          ) : null}
        </div>
      </div>
    </main>
  );
}
