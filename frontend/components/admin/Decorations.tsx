export function PurpleStarSticker({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none select-none sticker-shadow ${className}`}
    >
      <path
        d="m50 6 12 25 28 4-20 21 5 29-25-13-25 13 5-29L10 35l28-4Z"
        fill="var(--color-yellow)"
        transform="translate(4 6)"
      />
      <path
        d="m50 6 12 25 28 4-20 21 5 29-25-13-25 13 5-29L10 35l28-4Z"
        fill="var(--color-purple)"
        stroke="var(--color-white)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function OrangeFishSticker({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 70"
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none select-none sticker-shadow ${className}`}
    >
      <path
        d="M15 40C32 10 65 10 87 27l17-8q16-4 10 11l-7 12q-2 13-15 7C60 68 31 59 15 40Z"
        fill="var(--color-teal-dark)"
        opacity="0.25"
        transform="translate(1 4)"
      />
      <path
        d="M9 35C27 5 61 9 83 24l18-8q17-4 10 12l-7 11q-2 13-16 7C57 65 28 55 9 35Z"
        fill="var(--color-orange)"
        stroke="var(--color-white)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M40 20q12 11 4 25M63 26l10 8-11 8"
        fill="none"
        stroke="var(--color-yellow)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="27" cy="29" r="3.5" fill="var(--color-ink)" />
      <circle cx="26" cy="28" r="1.1" fill="var(--color-white)" />
    </svg>
  );
}

export function Burst2026Sticker({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 100"
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none select-none sticker-shadow ${className}`}
    >
      <path
        d="m60 4 13 10 19-1 3 13 19 9-12 14 9 17-20 5-6 16-20-2-16 11-13-12-21-1 1-17L3 54l15-14-1-18 23-2Z"
        fill="var(--color-magenta)"
        transform="translate(2 3)"
      />
      <path
        d="m60 4 13 10 19-1 3 13 19 9-12 14 9 17-20 5-6 16-20-2-16 11-13-12-21-1 1-17L3 54l15-14-1-18 23-2Z"
        fill="var(--color-purple)"
        stroke="var(--color-pink)"
        strokeWidth="2.5"
      />
      <path
        d="m59 14 13 8 15-1 3 11 13 6-9 12 6 11-15 4-6 13-15-2-14 10-10-10-16-1 1-13-12-9 13-11-1-14 17-1Z"
        fill="none"
        stroke="var(--color-white)"
        strokeWidth="1.5"
      />
      <text
        x="59"
        y="58"
        textAnchor="middle"
        fill="var(--color-white)"
        fontFamily="var(--font-fredoka), sans-serif"
        fontSize="22"
        fontWeight="700"
      >
        2026
      </text>
    </svg>
  );
}

export function HangingNotesDecoration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 230 72"
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none select-none sticker-shadow ${className}`}
    >
      <path
        d="M0 4Q115 58 230 5"
        fill="none"
        stroke="var(--color-pink)"
        strokeWidth="2.2"
      />
      <g transform="translate(38 22) rotate(8)">
        <path d="M0 0h48v37q-24 5-48 0Z" fill="var(--color-green)" />
        <path d="M0 0h48v6H0Z" fill="var(--color-teal-dark)" opacity="0.2" />
        <circle cx="24" cy="0" r="4" fill="var(--color-orange)" />
      </g>
      <g transform="translate(144 19) rotate(-9)">
        <path d="M0 0h45v37l-9 4H0Z" fill="var(--color-yellow)" />
        <path d="m36 41 1-9 8 5Z" fill="var(--color-white)" opacity="0.7" />
        <circle cx="22" cy="0" r="4" fill="var(--color-pink)" />
      </g>
    </svg>
  );
}

export function CornerStickyNote({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none select-none sticker-shadow ${className}`}
    >
      <path d="M8 9h64v55L58 75H8Z" fill="var(--color-yellow)" />
      <path d="m58 75 1-15 13 4Z" fill="var(--color-white)" opacity="0.75" />
      <path
        d="M27 4h27v12H27Z"
        fill="var(--color-white)"
        opacity="0.45"
        transform="rotate(-7 40 10)"
      />
    </svg>
  );
}
