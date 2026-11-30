import type { ReactNode } from "react";
import { goBack } from "../router";

/**
 * The top of a screen: a back control (a chevron and the name of where it goes), the one h1, and
 * up to two actions. It sticks to the top of the screen column while the rows scroll under it.
 * `large` is for a tab's own screen. `titleHidden` keeps the h1 for a screen reader but draws
 * nothing, for a screen whose own heading is further down (the Opening page).
 */
export function TopBar({
  title,
  back,
  large,
  titleHidden,
  actions,
  children,
}: {
  title: string;
  back?: { to: string; label: string };
  large?: boolean;
  titleHidden?: boolean;
  actions?: ReactNode;
  /** Drawn under the title row: a line of status, say. */
  children?: ReactNode;
}) {
  // h1 is focused by the router after a change of screen, so it can take focus but is not in the tab order.
  const h1 = (
    <h1 tabIndex={-1} className={titleHidden ? "visually-hidden" : large ? "large" : undefined}>
      {title}
    </h1>
  );
  return (
    <header className="topbar">
      {back ? (
        <>
          <div className="topbar-row">
            <button type="button" className="topbar-back" aria-label={`Back to ${back.label}`} onClick={() => goBack(back.to)}>
              <span aria-hidden="true">‹</span> {back.label}
            </button>
            {actions && <div className="topbar-actions">{actions}</div>}
          </div>
          {titleHidden ? h1 : <div className="topbar-row">{h1}</div>}
        </>
      ) : titleHidden ? (
        <>
          {h1}
          {actions && (
            <div className="topbar-row">
              <div className="topbar-actions">{actions}</div>
            </div>
          )}
        </>
      ) : (
        <div className="topbar-row">
          {h1}
          {actions && <div className="topbar-actions">{actions}</div>}
        </div>
      )}
      {children}
    </header>
  );
}
