import type { ReactNode } from "react";
import { Illustration, type ArtName } from "../components/Illustration";

/** A screen or a group with nothing in it: a small guinea pig, a title that says why, and a line or a way forward. */
export function Empty({ art = "lookout", title, children, action }: { art?: ArtName; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="kit-empty">
      <Illustration name={art} size="sm" />
      <p className="kit-empty-title">{title}</p>
      {children && <div className="kit-empty-says">{children}</div>}
      {action && <div className="kit-empty-action">{action}</div>}
    </div>
  );
}
