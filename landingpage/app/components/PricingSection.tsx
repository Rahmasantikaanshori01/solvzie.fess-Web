import Link from "next/link";
import { Fish, Icon, Star } from "@/app/components/Icons";
import { SectionLabel } from "@/app/components/SectionLabel";
import {
  FREE_BENEFITS,
  PREMIUM_BENEFITS,
  PRICING_PLANS,
} from "@/app/lib/data";
import "./PricingSection.css";

const INSTALL_APP_PATH = "/install-aplikasi";

export function PricingSection() {
  return (
    <section
      id="harga"
      className="dark-section section-grid section-space"
      aria-labelledby="harga-title"
      tabIndex={-1}
    >
      <div className="page-width relative">
        <div className="section-heading centered relative mx-auto max-w-4xl pb-5">
          <SectionLabel color="mint">PREMIUM MEMBERSHIP</SectionLabel>
          <h2 id="harga-title">
            Buka level <span>lebih seru!</span>
          </h2>
          <p>
            Eksplor template dan bubble story eksklusif, lalu pilih durasi
            Premium yang pas buatmu.
          </p>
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
        </div>

        <div
          className="pointer-events-none hidden min-[1100px]:block"
          aria-hidden="true"
        >
          <Star className="sticker harga-star" />
          <Star className="sticker harga-star-small" color="#F9A8C4" />
          <Fish className="sticker harga-fish" />
        </div>

        <div className="relative mx-auto grid max-w-[1056px] gap-x-6 gap-y-9 min-[800px]:grid-cols-3">
          {PRICING_PLANS.map((plan) => {
            const free = plan.title === "FREE";
            return (
              <article
                key={plan.title}
                className="feature-card harga-card flex min-w-0 flex-col !border-[var(--purple)]"
                aria-labelledby={`harga-${plan.title}`}
              >
                <header className="text-center">
                  <h3
                    id={`harga-${plan.title}`}
                    className={`harga-plan inline-flex ${plan.color}`}
                  >
                    {plan.title}
                  </h3>
                  <div className="font-sans text-[clamp(1.9rem,3.5vw,2.75rem)] leading-tight font-semibold">
                    {plan.price}
                  </div>
                  <div className="mt-1 text-sm">
                    {free ? "Selamanya" : `${plan.days} hari`}
                  </div>
                  <div className="mt-3 flex min-h-7 justify-center">
                    {free && (
                      <span className="icon-purple rounded-full px-3 py-1 text-xs font-bold">
                        Paket Dasar
                      </span>
                    )}
                  </div>
                </header>
                <ul
                  role="list"
                  className="harga-benefits my-5 grid gap-3 border-t pt-5 text-sm leading-relaxed"
                >
                  {(free ? FREE_BENEFITS : PREMIUM_BENEFITS).map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5">
                      <span
                        className={`grid size-5 shrink-0 place-items-center rounded-full ${plan.color}`}
                      >
                        <Icon name="check" size={14} />
                      </span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
                {free ? (
                  <span className="icon-purple mt-auto grid min-h-[51px] place-items-center rounded-full px-3 text-center text-sm font-bold">
                    Gratis
                  </span>
                ) : (
                  <Link
                    href={INSTALL_APP_PATH}
                    className="button button-purple harga-cta mt-auto w-full"
                    aria-label={`Pilih Paket ${plan.title}`}
                  >
                    Pilih Paket <Icon name="arrow" size={18} />
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
