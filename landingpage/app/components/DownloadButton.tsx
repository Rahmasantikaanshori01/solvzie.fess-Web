"use client";

import type { ReactNode } from "react";
import { Icon } from "@/app/components/Icons";
import { LANDING_LINKS, hasExternalUrl } from "@/app/lib/config";

interface DownloadButtonProps {
  children?: ReactNode;
  className?: string;
  onUnavailable: () => void;
  onAfterClick?: () => void;
}

export function DownloadButton({
  children = "Unduh APK",
  className = "",
  onUnavailable,
  onAfterClick,
}: DownloadButtonProps) {
  const apkAvailable = hasExternalUrl(LANDING_LINKS.apkDownloadUrl);

  return (
    <a
      href={apkAvailable ? LANDING_LINKS.apkDownloadUrl : "#instal"}
      className={`button ${className}`}
      rel={apkAvailable ? "noopener noreferrer" : undefined}
      onClick={(event) => {
        if (!apkAvailable) {
          event.preventDefault();
          onUnavailable();
        }
        onAfterClick?.();
      }}
    >
      <Icon name="download" size={19} />
      <span>{children}</span>
    </a>
  );
}
