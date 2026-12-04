import type { ReactNode } from "react";

export function SectionLabel({
  children,
  color = "purple",
}: {
  children: ReactNode;
  color?: "purple" | "pink" | "orange" | "mint";
}) {
  return <span className={`section-label label-${color}`}>{children}</span>;
}
