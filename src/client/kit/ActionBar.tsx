import { useEffect, type ReactNode } from "react";

// The toast sits above the action bar, so the bar tells the page it is there (a class on the body, which sets --bottom-bars). Counted, because a screen can swap one bar for another and React may mount, clean up and mount again.
let bars = 0;
const CLASS = "has-action-bar";

/**
 * A 72px bar that sticks to the foot of the screen column: directly above the tab bar on a phone,
 * at the bottom of the window on a wide screen. Put the screen's one main action in it.
 */
export function ActionBar({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (bars++ === 0) document.body.classList.add(CLASS);
    return () => {
      if (--bars === 0) document.body.classList.remove(CLASS);
    };
  }, []);
  return <div className="action-bar">{children}</div>;
}
