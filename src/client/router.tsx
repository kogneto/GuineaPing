import { useEffect, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { applyQuery, backIsHistory, canRestoreScroll, documentTitle, entryNumber, isAppState } from "./routerLogic";
import type { AppState } from "./routerLogic";

export type { AppState };
export { applyQuery, canRestoreScroll, documentTitle, entryNumber, isAppState };

export type Where = { path: string; query: URLSearchParams; search: string };

function whereFrom(path: string, search: string): Where {
  return { path, search, query: new URLSearchParams(search) };
}

// ---- The one store of the current location ----

const hasWindow = typeof window !== "undefined";
const listeners = new Set<() => void>();
let current: Where = hasWindow ? whereFrom(location.pathname, location.search) : whereFrom("/", "");

/** Re-reads the address bar. The Where object is replaced only when the path or query really changed, so subscribers re-render only then. */
function sync() {
  if (!hasWindow) return;
  if (location.pathname === current.path && location.search === current.search) return;
  current = whereFrom(location.pathname, location.search);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useLocation(): Where {
  return useSyncExternalStore(subscribe, () => current, () => current);
}

export function usePath(): string {
  return useSyncExternalStore(subscribe, () => current.path, () => current.path);
}

// ---- Scroll: saved in history.state per entry, restored on Back and Forward ----

let restoring = 0; // a token; non-zero while a restore waits for the page to be tall enough
let restoreToken = 0;
let saveTimer: ReturnType<typeof setTimeout> | undefined;

function saveScroll() {
  if (!hasWindow || restoring) return; // while a restore waits, window.scrollY is not this entry's
  try {
    const state = isAppState(history.state) ? history.state : { app: true, n: 0 };
    history.replaceState({ ...state, scrollY: Math.round(window.scrollY) }, "");
  } catch {
    // replaceState can be refused (for example too many calls in a row); the scroll is just not saved.
  }
}

function cancelRestore() {
  restoreToken++;
  restoring = 0;
}

/** Scrolls to y once the document is tall enough. Rows may not be rendered yet, so this tries on the next frames for about a second. */
function restoreScroll(y: number) {
  cancelRestore();
  if (y <= 0) {
    window.scrollTo(0, 0);
    return;
  }
  const token = ++restoreToken;
  restoring = token;
  const started = performance.now();
  const step = () => {
    if (restoreToken !== token) return;
    const waited = performance.now() - started;
    if (canRestoreScroll(y, document.documentElement.scrollHeight, window.innerHeight, waited)) {
      window.scrollTo(0, y);
      restoring = 0;
      return;
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function savedScroll(): number {
  const s = history.state as { scrollY?: unknown } | null;
  return s && typeof s.scrollY === "number" ? s.scrollY : 0;
}

if (hasWindow) {
  try {
    history.scrollRestoration = "manual";
  } catch {
    // Not settable in some embedded views; the saved positions still work.
  }
  // Stamp the entry the app loaded on. After a reload the entry keeps its counter and saved scroll.
  if (!isAppState(history.state)) {
    const old = typeof history.state === "object" && history.state !== null ? history.state : {};
    history.replaceState({ ...old, app: true, n: 0 }, "");
  } else if (savedScroll() > 0) {
    restoreScroll(savedScroll());
  }

  window.addEventListener("popstate", () => {
    const pathChanged = location.pathname !== current.path;
    sync();
    // The new screen renders after this; the restore waits for it to be tall enough.
    if (pathChanged || savedScroll() > 0) restoreScroll(savedScroll());
  });
  window.addEventListener("scroll", () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveScroll, 150);
  }, { passive: true });
  window.addEventListener("pagehide", () => {
    clearTimeout(saveTimer);
    saveScroll();
  });
}

// ---- Moving around ----

export function navigate(to: string, opts: { replace?: boolean; state?: Record<string, unknown>; keepScroll?: boolean; keepFocus?: boolean } = {}) {
  if (!hasWindow) return;
  clearTimeout(saveTimer);
  saveScroll(); // before leaving, so Back lands here
  cancelRestore();
  const url = new URL(to, location.href);
  const target = url.pathname + url.search + url.hash;
  const pathChanged = url.pathname !== location.pathname;
  // Choosing the screen you are already on does not add a history entry.
  const replace = opts.replace || target === location.pathname + location.search + location.hash;
  const n = entryNumber(history.state);
  if (replace) {
    const from = isAppState(history.state) ? history.state.from : undefined;
    history.replaceState({ ...opts.state, app: true, n, ...(from !== undefined && { from }) }, "", target);
  } else {
    history.pushState({ ...opts.state, app: true, n: n + 1, from: location.pathname }, "", target);
  }
  if (pathChanged) keepFocusOnce = !!opts.keepFocus;
  sync();
  if (pathChanged && !opts.keepScroll) window.scrollTo(0, 0);
}

/** history.back() when this entry was pushed from the place the control names (its own query and scroll come back); a push to the fallback when the app has entries behind but they lead elsewhere; a replace on a cold open. */
export function goBack(fallback: string) {
  if (!hasWindow) return;
  const n = entryNumber(history.state);
  const from = isAppState(history.state) ? history.state.from : undefined;
  if (backIsHistory(n, from, fallback)) history.back();
  else if (n === 0) navigate(fallback, { replace: true });
  else navigate(fallback);
}

/** The page's own address with these query changes (null removes one), as a string to pass to navigate. */
export function withQuery(changes: Record<string, string | null>): string {
  return applyQuery(location.pathname, location.search, changes);
}

// ---- Screen title, focus and announcement ----

let lastScreenPath: string | null = null;
let announceToken = 0;
let latestTitle: string | null = null;
let keepFocusOnce = false; // set by navigate({ keepFocus }); consumed by the next arrival, which announces without moving focus

function liveRegion(): HTMLElement {
  let el = document.getElementById("route-says");
  if (!el) {
    el = document.createElement("div");
    el.id = "route-says";
    el.setAttribute("role", "status");
    el.className = "visually-hidden";
    document.body.appendChild(el);
  }
  return el;
}

/** After a change of path: moves focus to the page's h1 unless the navigation asked to keep focus or focus sits in a toast or dialog (once it has rendered; waits up to about a second) and says the title in the live region. */
function arriveOnScreen() {
  const keepFocus = keepFocusOnce;
  keepFocusOnce = false;
  const token = ++announceToken;
  const started = performance.now();
  const step = () => {
    if (announceToken !== token) return;
    const h1 = document.querySelector<HTMLElement>("main h1");
    if (h1) {
      if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
      const at = document.activeElement;
      // Not while the Member is on a toast's Undo or inside an open dialog: that is where they were just put.
      const holdsFocus = at instanceof Element && !!at.closest("[data-toast], .toast, [role=dialog]");
      if (!keepFocus && !holdsFocus) h1.focus({ preventScroll: true });
      liveRegion().textContent = latestTitle ?? h1.textContent ?? "";
    } else if (performance.now() - started < 1000) {
      requestAnimationFrame(step);
    } else if (latestTitle) {
      liveRegion().textContent = latestTitle;
    }
  };
  requestAnimationFrame(step);
}

/** Sets document.title to "<title> - GuineaPing"; after a change of path moves focus to the page's h1 and announces the title. A change of query only, and the first load, do neither. */
export function useScreen(title: string | null) {
  const { path } = useLocation();
  latestTitle = title;
  useEffect(() => {
    document.title = documentTitle(title);
  }, [title]);
  useEffect(() => {
    const changed = lastScreenPath !== null && lastScreenPath !== path;
    lastScreenPath = path;
    if (changed) arriveOnScreen();
  }, [path]);
}

// ---- Link ----

export function Link({
  to,
  className,
  children,
  replace,
  onClick,
  id,
  "aria-label": label,
  "aria-current": ariaCurrent,
}: {
  to: string;
  className?: string;
  children: ReactNode;
  replace?: boolean;
  "aria-label"?: string;
  "aria-current"?: "page" | undefined;
  id?: string;
  onClick?: () => void;
}) {
  const handle = (e: MouseEvent) => {
    onClick?.();
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to, { replace });
  };
  return (
    <a href={to} id={id} className={className} aria-label={label} aria-current={ariaCurrent} onClick={handle}>
      {children}
    </a>
  );
}
