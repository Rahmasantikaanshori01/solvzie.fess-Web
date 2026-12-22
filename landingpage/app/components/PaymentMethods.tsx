"use client";

import { useState } from "react";
import Link from "next/link";

const CATEGORIES = [
  {
    id: "qris",
    title: "QRIS",
    description: "Bayar dengan scan QR.",
    channels: [],
  },
  {
    id: "wallet",
    title: "E-Wallet",
    description: "GoPay, ShopeePay, DANA.",
    channels: [
      { id: "gopay", title: "GoPay" },
      { id: "shopeepay", title: "ShopeePay" },
      { id: "dana", title: "DANA" },
    ],
  },
  {
    id: "bank",
    title: "Transfer Bank",
    description: "BCA, BNI, BRI, Mandiri, Permata.",
    channels: [
      { id: "bca", title: "BCA Virtual Account" },
      { id: "bni", title: "BNI Virtual Account" },
      { id: "bri", title: "BRI Virtual Account" },
      { id: "mandiri", title: "Mandiri Virtual Account" },
      { id: "permata", title: "Permata Virtual Account" },
    ],
  },
] as const;

type CategoryId = (typeof CATEGORIES)[number]["id"];

const ICON_PATHS = {
  qris: "M3 3h6v6H3zm12 0h6v6h-6zM3 15h6v6H3zm12 0h3v3h3v3h-6zm6-3v2m-9-2h-2",
  wallet:
    "M20 8V5H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h15v-4M3 7a2 2 0 0 0 2 2h16v7h-6a3.5 3.5 0 1 1 0-7m2 3.5h.01",
  bank: "M3 9l9-5 9 5H3Zm1 11h16M7 12v5m5-5v5m5-5v5",
  box: "M3 7l9-4 9 4v10l-9 4-9-4Zm0 0 9 4 9-4m-9 4v10M7.5 5l9 4",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  back: "M20 12H5m6 6-6-6 6-6",
} as const;

function PaymentIcon({ kind }: { kind: keyof typeof ICON_PATHS }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICON_PATHS[kind]} />
    </svg>
  );
}

function RadioCard({
  name,
  id,
  title,
  description,
  kind,
  checked,
  compact = false,
  onSelect,
}: {
  name: string;
  id: string;
  title: string;
  description?: string;
  kind: CategoryId;
  checked: boolean;
  compact?: boolean;
  onSelect: () => void;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-2.5 rounded-2xl border-2 border-[#ddd1ea] bg-white px-3 transition-colors has-[:checked]:border-[#563bb1] has-[:checked]:bg-[#f3efff] has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-dark-teal ${
        compact ? "min-h-12 py-2" : "min-h-15 py-2.5"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={id}
        checked={checked}
        onChange={onSelect}
        className="size-4 shrink-0 accent-[#563bb1] sm:size-5"
      />
      <span
        className={`${
          kind === "wallet" ? "icon-purple" : "icon-mint"
        } grid shrink-0 place-items-center rounded-lg ${
          compact ? "size-7" : "size-9"
        }`}
      >
        <PaymentIcon kind={kind} />
      </span>
      <span className="min-w-0">
        <span
          className={`block font-sans leading-tight font-semibold ${
            compact ? "text-base" : "text-lg"
          }`}
        >
          {title}
        </span>
        {description && (
          <span className="block text-sm leading-relaxed">{description}</span>
        )}
      </span>
    </label>
  );
}

export function PaymentMethods({
  plan,
  orderUrl,
  panel,
  primary,
  onComplete,
}: {
  plan: { title: string; days: number; price: string };
  orderUrl: string;
  panel: string;
  primary: string;
  onComplete: (method: string) => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(
    null,
  );
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);

  const activeCategory = CATEGORIES.find((cat) => cat.id === selectedCategory);
  const resolvedMethod =
    selectedCategory === "qris"
      ? "QRIS"
      : activeCategory?.channels.find((ch) => ch.id === selectedChannel)
          ?.title ?? null;

  const backClass =
    "button icon-purple !text-[#493e63] !text-sm !whitespace-normal text-center";

  function handleSelectCategory(id: CategoryId) {
    if (id !== selectedCategory) {
      setSelectedCategory(id);
      setSelectedChannel(null);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!resolvedMethod) return;
    onComplete(resolvedMethod);
  }

  return (
    <section className={`${panel} mt-6 sm:mt-8`} aria-labelledby="payment-title">
      <form onSubmit={handleSubmit}>
        <div className="grid gap-5 min-[760px]:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] min-[760px]:gap-0">
          <div className="min-w-0 min-[760px]:border-r min-[760px]:border-[#ddd1ea] min-[760px]:pr-6">
            <h2 className="mb-3 flex items-center gap-2 font-sans text-2xl font-semibold">
              <span className="text-[#563bb1]">
                <PaymentIcon kind="box" />
              </span>{" "}
              Ringkasan Pesanan
            </h2>
            <dl className="space-y-3 rounded-2xl border border-[#ddd1ea] bg-[#f3efff] p-4 text-sm sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <dt className="font-bold">Paket Premium</dt>
                <dd className="icon-mint rounded-full px-3 py-1 font-bold">
                  {plan.title}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt>Masa Berlaku</dt>
                <dd>{plan.days} hari</dd>
              </div>
              <div className="border-t border-[#ddd1ea] pt-3">
                <dt className="font-bold">Total Pembayaran</dt>
                <dd className="mt-1 font-sans text-3xl leading-tight font-semibold text-[#563bb1]">
                  {plan.price}
                </dd>
              </div>
            </dl>
          </div>

          <div className="min-w-0 min-[760px]:pl-6">
            <h2
              id="payment-title"
              className="mb-3 flex items-center gap-2 font-sans text-2xl font-semibold"
            >
              <span className="text-[#563bb1]">
                <PaymentIcon kind="wallet" />
              </span>{" "}
              Pilih Metode Pembayaran
            </h2>
            <fieldset aria-labelledby="payment-title" className="grid min-w-0 gap-2.5">
              {CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category.id;
                return (
                  <div key={category.id} className="grid gap-2">
                    <RadioCard
                      name="payment-category"
                      id={category.id}
                      title={category.title}
                      description={category.description}
                      kind={category.id}
                      checked={isSelected}
                      onSelect={() => handleSelectCategory(category.id)}
                    />
                    {isSelected && category.channels.length > 0 && (
                      <div
                        className="grid gap-2 rounded-2xl border border-[#ddd1ea] bg-[#f3efff]/70 p-2.5 sm:grid-cols-2"
                        role="radiogroup"
                        aria-label={`Pilih ${category.title}`}
                      >
                        {category.channels.map((channel) => (
                          <RadioCard
                            key={channel.id}
                            name="payment-channel"
                            id={channel.id}
                            title={channel.title}
                            kind={category.id}
                            checked={selectedChannel === channel.id}
                            compact
                            onSelect={() => setSelectedChannel(channel.id)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </fieldset>
          </div>
        </div>

        <div className="mt-5 grid gap-3 border-t border-[#ddd1ea] pt-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between">
          <Link href={orderUrl} className={backClass}>
            <PaymentIcon kind="back" /> Kembali ke Order Premium
          </Link>
          <button
            type="submit"
            disabled={!resolvedMethod}
            className={`${primary} w-full sm:w-auto disabled:cursor-not-allowed disabled:!transform-none disabled:!bg-[#ddd1ea] disabled:!text-dark-teal disabled:!shadow-none`}
          >
            Bayar Sekarang <PaymentIcon kind="arrow" />
          </button>
        </div>
        <div className="mt-3 text-sm leading-relaxed">
          Simulasi frontend · Tidak memproses transaksi nyata.
        </div>
      </form>
    </section>
  );
}
