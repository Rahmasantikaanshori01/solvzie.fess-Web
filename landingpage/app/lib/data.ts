import type { IconName } from "@/app/components/Icons";

export const NAV_LINKS = [
  { label: "Features", href: "#fitur" },
  { label: "How it works", href: "#cara-kerja" },
  { label: "Pricing", href: "#harga" },
  { label: "Install", href: "#instal" },
  { label: "FAQ", href: "#faq" },
] as const;

export const FEATURES: {
  title: string;
  text: string;
  icon: IconName;
  color: string;
  number: string;
}[] = [
  {
    title: "Pesan anonim",
    text: "Beri ruang buat pesan jujur, tanpa harus tahu siapa pengirimnya.",
    icon: "message",
    color: "pink",
    number: "01",
  },
  {
    title: "Link pribadi",
    text: "Satu link milikmu, siap dibagikan ke teman-temanmu.",
    icon: "link",
    color: "mint",
    number: "02",
  },
  {
    title: "Template desain",
    text: "Pilih tampilan yang paling kamu banget untuk pesan favoritmu.",
    icon: "design",
    color: "purple",
    number: "03",
  },
  {
    title: "Bagikan ke story",
    text: "Ubah pesan favorit jadi story Instagram dengan mudah.",
    icon: "story",
    color: "orange",
    number: "04",
  },
  {
    title: "Inbox dan arsip",
    text: "Baca pesan yang masuk dan simpan di arsipmu.",
    icon: "inbox",
    color: "yellow",
    number: "05",
  },
  {
    title: "Akun bersama",
    text: "Kelola pesan bareng teman lewat satu akun bersama.",
    icon: "users",
    color: "blue",
    number: "06",
  },
];

export const INSTALL_STEPS = [
  {
    title: "Unduh file APK",
    text: "Ketuk tombol Unduh APK dan tunggu sampai unduhan selesai.",
  },
  {
    title: "Izinkan instal dari sumber tidak dikenal",
    text: "Buka pengaturan perangkat, lalu izinkan instalasi dari sumber unduhanmu.",
  },
  {
    title: "Ketuk Instal lalu buka",
    text: "Selesaikan instalasi, buka aplikasinya, dan mulai buat link-mu.",
  },
] as const;

export const PRICING_PLANS = [
  { title: "FREE", price: "Rp0", days: 0, color: "icon-pink" },
  { title: "WEEK", price: "Rp10.000", days: 7, color: "icon-mint" },
  { title: "MONTH", price: "Rp35.000", days: 30, color: "icon-purple" },
] as const;

export type PricingPlan = (typeof PRICING_PLANS)[number];
export type PaidPlanTitle = "WEEK" | "MONTH";

export const FREE_BENEFITS = [
  "Terima pesan anonim",
  "Hingga 2 link NGL",
  "5 template foto per link",
  "Inbox dan arsip",
] as const;

export const PREMIUM_BENEFITS = [
  "Truth or Dare",
  "Template Eksklusif",
  "Bubble Story Eksklusif",
  "Request Lagu",
] as const;

export const FAQS = [
  {
    question: "Apakah solvzie.fess gratis?",
    answer:
      "Ya, kamu bisa menggunakan solvzie.fess secara gratis. Unduh APK-nya dan mulai buat link pribadimu.",
  },
  {
    question: "Identitas pengirim benar-benar rahasia?",
    answer:
      "Ya. Pesan dikirim secara anonim, jadi identitas pengirim tidak ditampilkan kepada penerima.",
  },
  {
    question: "Sudah ada versi iPhone?",
    answer: "Belum. Saat ini solvzie.fess hanya tersedia untuk Android melalui file APK.",
  },
  {
    question: "Bagaimana cara request lagu?",
    answer: "Cukup tulis request lagu di dalam pesan yang kamu kirim.",
  },
] as const;
