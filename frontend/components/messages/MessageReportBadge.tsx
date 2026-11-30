import type { MessageReportInfo } from "@/lib/types/messages";

export function MessageReportBadge({ report }: { report: MessageReportInfo }) {
  if (report.isReported) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full border border-[var(--color-white)] bg-[var(--color-orange)] px-3 py-1 font-sans text-xs font-bold text-[var(--color-ink)] shadow-[0_2px_0_rgba(14,74,94,0.18)] whitespace-nowrap"
        title={report.latestReason ?? "Pesan dilaporkan"}
      >
        Dilaporkan
        {report.reportCount > 1 ? ` (${report.reportCount})` : ""}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full border border-[var(--color-white)] bg-[var(--color-green)] px-3 py-1 font-sans text-xs font-bold text-[var(--color-teal-dark)] shadow-[0_2px_0_rgba(14,74,94,0.18)] whitespace-nowrap">
      Normal
    </span>
  );
}
