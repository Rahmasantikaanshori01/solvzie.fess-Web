import type { ReactNode } from "react";

export type IconName =
  | "download"
  | "arrow"
  | "message"
  | "link"
  | "design"
  | "story"
  | "inbox"
  | "users"
  | "shield"
  | "check"
  | "android";

const ICON_PATHS: Record<IconName, ReactNode> = {
  download: (
    <>
      <path d="M12 3v12m-5-5 5 5 5-5" />
      <path d="M4 15v5h16v-5" />
    </>
  ),
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  message: <path d="M20 11a8 8 0 0 1-8 8H5l-4 3 2-7A9 9 0 1 1 20 11Z" />,
  link: (
    <path
      d="m10 13 4-4m-6 7-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m0 2 1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0"
      transform="translate(2 0)"
    />
  ),
  design: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M3 9h18M9 9v12m6-16v2M5 5v2" />
    </>
  ),
  story: (
    <>
      <rect x="5" y="2" width="14" height="20" rx="4" />
      <path d="M9 18h6m-3-4V6m-3 3 3-3 3 3" />
    </>
  ),
  inbox: (
    <>
      <path d="m5 4-3 9v7h20v-7l-3-9ZM2 13h6l2 3h4l2-3h6" />
      <path d="M8 8h8" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21v-3a7 7 0 0 1 14 0v3m1-17a4 4 0 0 1 0 8m2 3a6 6 0 0 1 3 6" />
    </>
  ),
  shield: (
    <>
      <path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  android: (
    <>
      <path d="M4 11a8 8 0 0 1 16 0v7H4Zm3-7L5 1m12 3 2-3M2 11v7m20-7v7M8 18v4m8-4v4" />
      <path d="M8 8h.01M16 8h.01" />
    </>
  ),
};

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

export function Star({
  className = "",
  color = "#FFD166",
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <path
        d="m50 5 12 29 31 3-24 22 7 32-26-17-27 17 7-32L6 37l32-3Z"
        fill={color}
        stroke="white"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="m40 42 6-12"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        opacity=".65"
      />
    </svg>
  );
}

export function Fish({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 180 105" aria-hidden="true">
      <path
        d="M133 39c10-10 22-17 34-14l-5 25 5 24c-13 3-24-4-34-14C100 104 35 95 8 59c-5-7-5-11 0-17C39 9 105 4 133 39Z"
        fill="#FF9A4D"
        stroke="#fff9e9"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path d="M65 24c11 12 13 38 0 57" fill="none" stroke="#e77a30" strokeWidth="4" />
      <path
        d="m91 44 19 8-19 9"
        fill="#FFD166"
        stroke="#e77a30"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="38" cy="45" r="6" fill="#174454" />
      <circle cx="36" cy="43" r="2" fill="white" />
      <path
        d="M18 62q9 7 17 0"
        fill="none"
        stroke="#af5a28"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
