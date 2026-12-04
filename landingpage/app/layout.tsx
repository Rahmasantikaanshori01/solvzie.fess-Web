import type { Metadata, Viewport } from "next";
import { Fredoka, Lilita_One, Space_Mono } from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fredoka",
  display: "swap",
});

const lilitaOne = Lilita_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-lilita-one",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#1B5F78",
};

export const metadata: Metadata = {
  title: "solvzie.fess — Pesan kecil, cerita besar.",
  description:
    "Terima pesan anonim, seru dan aman! Buat link-mu di solvzie.fess, bagikan ke teman, lalu jadikan pesan favorit story Instagram. Unduh untuk Android.",
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    title: "solvzie.fess — Pesan kecil, cerita besar.",
    description:
      "Terima pesan anonim, seru dan aman! Buat link-mu di solvzie.fess, bagikan ke teman, lalu jadikan pesan favorit story Instagram. Unduh untuk Android.",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/images/logo.jpeg",
        width: 1254,
        height: 1254,
        alt: "Logo solvzie.fess",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "solvzie.fess — Pesan kecil, cerita besar.",
    description:
      "Terima pesan anonim, seru dan aman! Buat link-mu di solvzie.fess, bagikan ke teman, lalu jadikan pesan favorit story Instagram. Unduh untuk Android.",
    images: ["/images/logo.jpeg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${fredoka.variable} ${lilitaOne.variable} ${spaceMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
