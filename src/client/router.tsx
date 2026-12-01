import { useEffect, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { applyQuery, backIsHistory, canRestoreScroll, documentTitle, entryNumber, isAppState, popReturnSteps, shouldAskToLeave } from "./routerLogic";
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

// ---- Leave guard ----

const DEFAULT_LEAVE_SAYS = "Leave without saving? What you typed will be lost.";
const guards: { says: string }[] = [];
let passOnce = false; // set by leaveNow(); lets the next navigation through unasked
let passTimer: ReturnType<typeof setTimeout> | undefined;
let popAllowed = false; // a Back the Member already agreed to (goBack asked first); the popstate it causes does not ask again
let popAllowedTimer: ReturnType<typeof setTimeout> | undefined;
let correcting = false; // true between our history.go() that undoes a declined Back or Forward and the popstate it causes
let correctingTimer: ReturnType<typeof setTimeout> | undefined;
let here = hasWindow ? entryNumber(history.state) : 0; // the entry number of the entry the screen is on

function onBeforeUnload(e: BeforeUnloadEvent) {
  e.preventDefault();
  e.returnValue = ""; // setting returnValue is what makes the browser ask
}

function updateUnload() {
  if (!hasWindow) return;
  window.removeEventListener("beforeunload", onBeforeUnload);
  if (guards.length > 0) window.addEventListener("beforeunload", onBeforeUnload);
}

/** Asks (once) when leaving for `toPath` would drop what a guard protects. True when the move may go ahead. A leaveNow() pass is used up here. */
function mayLeave(toPath: string): boolean {
  if (passOnce) {
    passOnce = false;
    clearTimeout(passTimer);
    return true;
  }
  if (!shouldAskToLeave(location.pathname, toPath, guards.length > 0)) return true;
  return window.confirm(guards[guards.length - 1]!.says);
}

/**
 * While `when` is true, leaving this screen asks first with window.confirm(says): navigate() and Link to a
 * different path (a change of query on the same path never asks), goBack(), the browser's Back and Forward
 * (a declined one puts the Member back on the entry they were on), and closing or reloading the tab.
 *
 * The guard follows the last render's `when`, so a caller that saves and then navigates in the same breath
 * must call leaveNow() first. With several guards mounted it asks once, in the most recent one's words.
 */
export function useLeaveGuard(when: boolean, says?: string): void {
  useEffect(() => {
    if (!when) return;
    const guard = { says: says ?? DEFAULT_LEAVE_SAYS };
    guards.push(guard);
    updateUnload();
    return () => {
      guards.splice(guards.indexOf(guard), 1);
      updateUnload();
    };
  }, [when, says]);
}

/**
 * Lets the NEXT navigation through unasked: call it right before navigate() or goBack() after a successful save
 * or a confirmed delete, in the same synchronous run. One navigation uses it up, and it lapses at the end of the
 * current task if nothing navigates, so it cannot leave a guard off for later.
 */
export function leaveNow(): void {
  passOnce = true;
  clearTimeout(passTimer);
  passTimer = setTimeout(() => {
    passOnce = false;
  }, 0);
}

// ---- Scroll: saved in history.state per entry, restored on Back and Forward ----

let restoring = 0; // a token; non-zero while a restore waits for the page to be tall enough
let restoreToken = 0;
let saveTimer: ReturnType<typeof setTimeout> | undefined;

function saveScroll() {
  if (!hasWindow || restoring || correcting) return; // while a restore waits, window.scrollY is not this entry's; while a declined Back is undone, the address is not either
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
    if (correcting) {
      // The popstate our own history.go() caused: back on the entry the Member was on; nothing more to do.
      correcting = false;
      clearTimeout(correctingTimer);
      return;
    }
    if (popAllowed) {
      popAllowed = false;
      clearTimeout(popAllowedTimer);
    } else if (shouldAskToLeave(current.path, location.pathname, guards.length > 0) && !window.confirm(guards[guards.length - 1]!.says)) {
      // Declined. The address has already changed; go back to the entry we were on. No sync(), no scroll.
      const steps = isAppState(history.state) ? popReturnSteps(here, entryNumber(history.state)) : 0;
      if (steps !== 0) {
        correcting = true;
        clearTimeout(correctingTimer);
        correctingTimer = setTimeout(() => {
          correcting = false;
        }, 1000);
        clearTimeout(saveTimer);
        history.go(steps);
        return;
      }
      // No way to tell how to get back (a foreign entry): let it go rather than strand the Member.
    }
    here = entryNumber(history.state);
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
  const url = new URL(to, location.href);
  if (!mayLeave(url.pathname)) return;
  clearTimeout(saveTimer);
  saveScroll(); // before leaving, so Back lands here
  cancelRestore();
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
  here = entryNumber(history.state);
  if (pathChanged) keepFocusOnce = !!opts.keepFocus;
  sync();
  if (pathChanged && !opts.keepScroll) window.scrollTo(0, 0);
}

/** history.back() when this entry was pushed from the place the control names (its own query and scroll come back); a push to the fallback when the app has entries behind but they lead elsewhere; a replace on a cold open. */
export function goBack(fallback: string) {
  if (!hasWindow) return;
  const n = entryNumber(history.state);
  const from = isAppState(history.state) ? history.state.from : undefined;
  if (backIsHistory(n, from, fallback)) {
    if (!mayLeave(new URL(fallback, location.href).pathname)) return;
    // Agreed here, so the browser's own leave prompt must not ask again; the next guard change puts it back if the page stays.
    window.removeEventListener("beforeunload", onBeforeUnload);
    // Agreed once here; the popstate that history.back() causes must not ask again.
    popAllowed = true;
    clearTimeout(popAllowedTimer);
    popAllowedTimer = setTimeout(() => {
      popAllowed = false;
    }, 1000);
    history.back();
  }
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
let arrivedUntitled: string | null = null; // the path whose screen arrived before it had a title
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
    const h1 = mainHeading();
    if (h1) {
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
    // Only on a real change of path: a second run of this effect for the same path (React runs effects twice in development) must not forget it.
    if (changed) arrivedUntitled = title === null ? path : null;
  }, [path]);
  // A screen that titles itself once its data has loaded: say the title, and take focus back if the placeholder h1 that held it is gone.
  useEffect(() => {
    if (title === null || arrivedUntitled !== path) return;
    arrivedUntitled = null;
    liveRegion().textContent = title;
    const at = document.activeElement;
    const lost = !at || at === document.body || !at.isConnected;
    if (lost) mainHeading()?.focus({ preventScroll: true });
  }, [title, path]);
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

/** The screen's heading, made able to take focus (it is not a control, so a script must be allowed to put focus there). Null while a screen has none. */
export function mainHeading(): HTMLElement | null {
  const h1 = document.querySelector<HTMLElement>("main h1");
  if (h1 && !h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
  return h1;
}
