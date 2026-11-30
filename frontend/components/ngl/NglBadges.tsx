import type { NglType } from "@/lib/types/ngls";
export { UserStatusBadge as NglStatusBadge } from "@/components/users/UserBadgeAndAvatar";

export function NglTypeBadge({ type }: { type: NglType }) {
  const isSongfess = type === "songfess";
  return (
    <span
      className={[
        "inline-flex items-center rounded-full border border-[var(--color-white)] px-3 py-1 font-sans text-xs font-bold shadow-[0_2px_0_rgba(14,74,94,0.16)] whitespace-nowrap",
        isSongfess
          ? "bg-[var(--color-pink)] text-[var(--color-ink)]"
          : "bg-[var(--color-blue)] text-[var(--color-white)]",
      ].join(" ")}
    >
      {isSongfess ? "Songfess" : "Menfess"}
    </span>
  );
}
