import Link from "next/link";
import { AdminIcon, type AdminIconName } from "@/components/admin/Icons";
import type { ActivityType, RecentActivityItem } from "@/lib/types/dashboard";

const ACTIVITY_STYLE: Record<
  ActivityType,
  { icon: AdminIconName; badgeClass: string }
> = {
  message: {
    icon: "messages",
    badgeClass: "bg-[#DBEAFE] text-[#1D4ED8]",
  },
  ngl: {
    icon: "ngl",
    badgeClass: "bg-[#D1FAE5] text-[#047857]",
  },
  user: {
    icon: "user",
    badgeClass: "bg-[#FFEDD5] text-[#C2410C]",
  },
};

export function RecentActivityCard({
  activities,
}: {
  activities: RecentActivityItem[];
}) {
  return (
    <section className="admin-card relative flex flex-col p-4 pt-6 sm:p-5 sm:pt-7">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="admin-pill-title -mt-9 -rotate-3 bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-4 py-1 text-sm sm:-mt-10 sm:text-base">
          Recent Activity
        </h2>

        <Link
          href="/activity-log"
          className="inline-flex min-h-[40px] items-center rounded-lg px-2 font-sans text-xs font-bold text-[var(--color-purple)] transition-colors hover:text-[var(--color-magenta)] sm:text-sm"
        >
          View All →
        </Link>
      </div>

      <div className="admin-card-dashed flex-1 px-3.5 py-2">
        {activities.length === 0 ? (
          <div className="flex min-h-[210px] items-center justify-center text-center font-mono text-sm text-[var(--color-muted)]">
            Belum ada aktivitas.
          </div>
        ) : (
          <ul className="divide-y divide-[var(--color-border-subtle)]">
            {activities.map((item) => {
              const style = ACTIVITY_STYLE[item.type];
              return (
                <li
                  key={item.id}
                  className="flex items-center gap-3.5 py-3.5 first:pt-2.5 last:pb-2.5"
                >
                  <div
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${style.badgeClass}`}
                  >
                    <AdminIcon name={style.icon} size={18} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-bold text-[var(--color-ink)] sm:text-sm">
                      {item.title}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-[var(--color-muted)]">
                      {item.timeLabel}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
