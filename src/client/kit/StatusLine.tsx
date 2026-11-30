import type { ReactNode } from "react";

/**
 * A line or two of plain status under a title. Muted 14px by default; `lead` is the first line
 * of a status, 16px in the text colour; `tone="warn"` is for something a Member should notice.
 */
export function StatusLine({ children, lead, tone }: { children: ReactNode; lead?: boolean; tone?: "warn" }) {
  return <p className={["status-line", lead && "lead", tone === "warn" && "warn"].filter(Boolean).join(" ")}>{children}</p>;
}
