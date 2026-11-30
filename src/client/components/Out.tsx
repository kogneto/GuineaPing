import type { ReactNode } from "react";

/**
 * A link that leaves GuineaPing, for a Clinic's own page or list. It opens in a new tab, and says
 * so: with an arrow for the eye, and in words for a screen reader.
 */
export function Out({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      {/* One piece, spaced by a margin: where the link is laid out as a row, a space between pieces would be dropped. */}
      <span className="out-arrow">
        <span aria-hidden="true">↗</span>
        <span className="visually-hidden"> (opens in a new tab)</span>
      </span>
    </a>
  );
}
