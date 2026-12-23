import { AdminIcon, type AdminIconName } from "@/components/admin/Icons";
import { PurpleStarSticker } from "@/components/admin/Decorations";
import { formatCount } from "@/lib/services/dashboard";
import type { PremiumOrdersSummary } from "@/lib/types/premiumOrders";

interface PremiumOrderSummaryCardsProps {
  summary: PremiumOrdersSummary | null;
  isLoading: boolean;
  errorMessage: string | null;
}

interface CardConfig {
  key: keyof PremiumOrdersSummary;
  label: string;
  icon: AdminIconName;
  accentClass: string;
  showStar?: boolean;
}

const CARDS: CardConfig[] = [
  {
    key: "total",
    label: "Total Orders",
    icon: "bag",
    accentClass: "bg-[var(--color-green)] text-[var(--color-teal-dark)] -rotate-6",
    showStar: true,
  },
  {
    key: "pending",
    label: "Pending Orders",
    icon: "activity",
    accentClass: "bg-[var(--color-purple)] text-[var(--color-white)] rotate-3",
  },
  {
    key: "approved",
    label: "Approved Orders",
    icon: "checkCircle",
    accentClass: "bg-[var(--color-green)] text-[var(--color-white)] -rotate-3",
  },
  {
    key: "rejected",
    label: "Rejected Orders",
    icon: "xCircle",
    accentClass: "bg-[var(--color-orange)] text-[var(--color-teal-dark)] rotate-3",
  },
];

export function PremiumOrderSummaryCards({
  summary,
  isLoading,
  errorMessage,
}: PremiumOrderSummaryCardsProps) {
  return (
    <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {CARDS.map((card) => (
        <section
          key={card.key}
          aria-label={card.label}
          className="admin-card relative flex flex-col justify-between p-4 sm:p-5"
        >
          {card.showStar && (
            <PurpleStarSticker className="absolute right-3.5 top-3 hidden h-8 w-8 rotate-12 sm:block" />
          )}

          <div className="mb-3 flex items-center">
            <div
              className={[
                "flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--color-white)] shadow-[2px_3px_0_rgba(14,74,94,0.16)]",
                card.accentClass,
              ].join(" ")}
            >
              <AdminIcon name={card.icon} size={20} />
            </div>
          </div>

          <div className="admin-card-dashed px-3.5 py-3">
            {isLoading ? (
              <div className="h-8 w-16 animate-pulse rounded bg-purple-100" />
            ) : errorMessage ? (
              <p className="font-sans text-2xl font-bold text-[var(--color-muted)]">
                -
              </p>
            ) : (
              <p className="font-sans text-[28px] font-bold leading-tight tracking-tight text-[var(--color-teal-dark)] sm:text-[32px]">
                {formatCount(summary?.[card.key] ?? 0)}
              </p>
            )}
            <p className="mt-1 font-mono text-xs text-[var(--color-muted)] sm:text-sm">
              {card.label}
            </p>
          </div>
        </section>
      ))}
    </div>
  );
}
