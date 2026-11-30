import type { Metadata } from "next";
import { Fredoka, Space_Mono } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "solvzie.fess — Admin Dashboard",
  description: "Panel admin untuk memantau pengguna, NGL, pesan, dan aktivitas platform solvzie.fess.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${fredoka.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh bg-[var(--color-bg-main)] text-[var(--color-ink)] font-mono">
        {children}
      </body>
    </html>
  );
}
