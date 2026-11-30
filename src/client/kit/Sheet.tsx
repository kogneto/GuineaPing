import { useEffect, useId, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

// The page behind does not scroll while a sheet is open. Counted, and restored as soon as the last one goes, because StrictMode mounts, cleans up and mounts again.
let locks = 0;
let before = "";
function lockScroll() {
  if (locks++ === 0) {
    before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
}
function unlockScroll() {
  if (--locks === 0) document.body.style.overflow = before;
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
const focusables = (within: HTMLElement) => [...within.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.getClientRects().length > 0);

/**
 * A bottom sheet over a scrim (a centred panel on a wide screen). Focus goes to its heading on
 * open, Tab stays inside it, Escape and a press on the scrim call `onClose`, the page behind does
 * not scroll, and focus goes back to where it was when the sheet closes. The page decides when it
 * is open by rendering it, so closing is `onClose` removing it.
 */
export function Sheet({ title, onClose, footer, closeLabel = "Done", children }: { title: string; onClose: () => void; footer?: ReactNode; closeLabel?: string; children: ReactNode }) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  // The latest onClose, so a new function each render does not restart the effect below and take focus back to the heading.
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lockScroll();
    heading.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        e.preventDefault();
        close.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      unlockScroll();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  const trap = (e: ReactKeyboardEvent) => {
    if (e.key !== "Tab" || !panel.current) return;
    const items = focusables(panel.current);
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) {
      e.preventDefault();
      return;
    }
    const at = document.activeElement;
    // The heading is focusable but not in the list, so Shift+Tab from it goes round to the last.
    if (e.shiftKey && (at === first || !items.includes(at as HTMLElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && at === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <div className="scrim" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={panel} onKeyDown={trap}>
        <div className="sheet-head">
          <h2 id={titleId} tabIndex={-1} ref={heading}>
            {title}
          </h2>
          <button type="button" className="btn quiet" onClick={onClose}>
            {closeLabel}
          </button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
