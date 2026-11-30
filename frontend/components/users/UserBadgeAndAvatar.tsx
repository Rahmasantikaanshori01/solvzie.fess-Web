import type { UserStatus } from "@/lib/types/users";

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const isActive = status === "active";
  return (
    <span
      className={[
        "inline-flex items-center rounded-full border border-[var(--color-white)] px-3 py-1 font-sans text-xs font-bold shadow-[0_2px_0_rgba(14,74,94,0.18)] whitespace-nowrap",
        isActive
          ? "bg-[var(--color-green)] text-[var(--color-teal-dark)]"
          : "bg-[var(--color-orange)] text-[var(--color-teal-dark)]",
      ].join(" ")}
    >
      {isActive ? "Aktif" : "Nonaktif"}
    </span>
  );
}

export function UserAvatar({
  username,
  avatarUrl,
  size = "sm",
}: {
  username: string;
  avatarUrl: string | null;
  size?: "sm" | "lg";
}) {
  const initial = username.trim().charAt(0).toUpperCase() || "U";
  const sizeClasses = size === "lg" ? "h-14 w-14 text-xl" : "h-9 w-9 text-xs";

  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={`Avatar ${username}`}
        className={`${sizeClasses} shrink-0 rounded-full border-2 border-[var(--color-white)] object-cover shadow-sm`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClasses} flex shrink-0 items-center justify-center rounded-full border-2 border-[var(--color-white)] bg-gradient-to-br from-[var(--color-purple)] to-[var(--color-pink)] font-sans font-bold text-[var(--color-white)] shadow-sm`}
    >
      {initial}
    </div>
  );
}
