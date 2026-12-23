import { AdminIcon } from "@/components/admin/Icons";
import type {
  PremiumOrderStatus,
  PremiumPaymentMethod,
} from "@/lib/types/premiumOrders";

export function formatRupiah(amount: number): string {
  return `Rp${new Intl.NumberFormat("id-ID").format(Math.max(0, amount))}`;
}

const STATUS_CONFIG: Record<
  PremiumOrderStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "border-amber-200 bg-amber-100 text-amber-800",
  },
  approved: {
    label: "Approved",
    className: "border-emerald-200 bg-emerald-100 text-emerald-800",
  },
  rejected: {
    label: "Rejected",
    className: "border-rose-200 bg-rose-100 text-rose-700",
  },
};

export function OrderStatusBadge({ status }: { status: PremiumOrderStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 font-sans text-xs font-bold whitespace-nowrap ${cfg.className}`}
    >
      {cfg.label}
    </span>
  );
}

export function PaymentMethodLabel({
  method,
}: {
  method: PremiumPaymentMethod;
}) {
  const isBank = method === "bank";
  return (
    <span className="inline-flex items-center gap-1.5 font-sans text-xs font-bold whitespace-nowrap text-[var(--color-teal-dark)] sm:text-sm">
      <AdminIcon
        name={isBank ? "bank" : "qris"}
        size={16}
        className="shrink-0 text-[var(--color-teal)]"
      />
      {isBank ? "Bank" : "QRIS"}
    </span>
  );
}
