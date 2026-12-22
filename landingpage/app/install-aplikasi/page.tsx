import type { Metadata } from "next";
import { InstallPremium } from "@/app/components/InstallPremium";

export const metadata: Metadata = {
  title: "Install Aplikasi · solvzie.fess",
  description:
    "Paket WEEK dan MONTH hanya bisa dibeli di aplikasi solvzie.fess. Unduh APK untuk memulai Premium.",
};

export default function InstallAplikasiPage() {
  return <InstallPremium />;
}
