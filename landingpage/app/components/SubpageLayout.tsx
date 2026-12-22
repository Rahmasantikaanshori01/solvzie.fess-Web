"use client";

import { useState, type ReactNode } from "react";
import { Footer } from "@/app/components/Footer";
import { Navbar } from "@/app/components/Navbar";
import { NoticeDialog } from "@/app/components/NoticeDialog";
import type { NoticeKind } from "@/app/lib/config";

export function SubpageLayout({
  children,
  compactMobile = false,
}: {
  children: ReactNode;
  compactMobile?: boolean;
}) {
  const [notice, setNotice] = useState<NoticeKind | null>(null);

  return (
    <>
      <Navbar
        basePath="/"
        compactMobile={compactMobile}
        onDownloadUnavailable={() => setNotice("download")}
      />
      {children}
      <Footer basePath="/" onOpenNotice={setNotice} />
      <NoticeDialog notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}
