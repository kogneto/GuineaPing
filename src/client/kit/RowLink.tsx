import type { ReactNode } from "react";
import { Link } from "../router";

/** A flat row that is one link, filling the width, with a hairline under it. `label` is for a screen reader when the row's words alone would not name where it goes. */
export function RowLink({ to, label, children }: { to: string; label?: string; children: ReactNode }) {
  return (
    <Link to={to} className="row" aria-label={label}>
      {children}
    </Link>
  );
}
