import { AdminIcon, type AdminIconName } from "@/components/admin/Icons";
import { PurpleStarSticker } from "@/components/admin/Decorations";
import { formatCount } from "@/lib/services/dashboard";

export type StatAccent = "green" | "purple" | "orange";

interface StatCardProps {
  label: string;
  value: number;
  trend: number;
  icon: AdminIconName;
  accent: StatAccent;
  showStarSticker?: boolean;
}

const ACCENT_CLASSES: Record<StatAccent, string> = {
  green: "bg-[var(--color-green)] text-[var(--color-teal-dark)] -rotate-6",
  purple: "bg-[var(--color-purple)] text-[var(--color-white)] rotate-6",
  orange: "bg-[var(--color-orange)] text-[var(--color-teal-dark)] -rotate-3",
};

export function StatCard({
  label,
  value,
  trend,
  icon,
  accent,
  showStarSticker = false,
}: StatCardProps) {
  const isPositive = trend >= 0;
  const formattedTrend = `${isPositive ? "↑" : "↓"} ${Math.abs(trend)}%`;

  return (
    <section
      aria-label={label}
      className="admin-card relative flex flex-col justify-between p-4 sm:p-5"
    >
      {showStarSticker && (
        <PurpleStarSticker className="absolute right-3.5 top-3 hidden h-8 w-8 rotate-12 sm:block" />
      )}

      <div className="mb-3 flex items-center">
        <div
          className={[
            "flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--color-white)] shadow-[2px_3px_0_rgba(14,74,94,0.16)]",
            ACCENT_CLASSES[accent],
          ].join(" ")}
        >
          <AdminIcon name={icon} size={20} />
        </div>
      </div>

      <div className="admin-card-dashed px-3.5 py-3">
        <p className="font-sans text-[28px] font-bold leading-tight tracking-tight text-[var(--color-teal-dark)] sm:text-[32px]">
          {formatCount(value)}
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="font-mono text-xs text-[var(--color-muted)] sm:text-sm">
            {label}
          </span>
          <span
            className={[
              "font-mono text-xs font-bold whitespace-nowrap sm:text-sm",
              isPositive ? "text-[#047857]" : "text-[var(--color-danger)]",
            ].join(" ")}
          >
            {formattedTrend}
          </span>
        </div>
      </div>
    </section>
  );
}
