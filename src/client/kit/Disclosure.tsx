import type { ReactNode } from "react";

/**
 * A closed row that opens to show more, on <details> and <summary> so it works without script and is announced
 * as expandable. `says` is a short muted note at the right of the row ("12 lines").
 */
export function Disclosure({ title, says, defaultOpen = false, children }: { title: string; says?: string; defaultOpen?: boolean; children: ReactNode }) {
  return (
    <details className="disclosure" open={defaultOpen || undefined}>
      <summary>
        <span className="disclosure-title">{title}</span>
        {says ? <span className="disclosure-says">{says}</span> : null}
        <svg className="disclosure-chevron" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 8l5 5 5-5" />
        </svg>
      </summary>
      <div className="disclosure-body">{children}</div>
    </details>
  );
}
