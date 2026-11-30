// The router's pure parts, in a plain .ts file so tests can import them without a JSX build.

/** What the app writes into history.state: `app` marks an entry the app made, `n` counts up from the entry the app loaded on, `from` is the path the Member came from when the app pushed it, `scrollY` is where the page was when it was left. */
export type AppState = { app: true; n: number; from?: string; scrollY?: number; [key: string]: unknown };

// ---- Pure helpers (exported for tests) ----

/** True for a history.state the app wrote. Anything else (null, a string, a foreign object) is not an app entry. */
export function isAppState(state: unknown): state is AppState {
  if (typeof state !== "object" || state === null) return false;
  const s = state as { app?: unknown; n?: unknown };
  return s.app === true && typeof s.n === "number" && Number.isFinite(s.n) && s.n >= 0;
}

/** The counter of an app entry; 0 when the state is not one the app wrote. */
export function entryNumber(state: unknown): number {
  return isAppState(state) ? state.n : 0;
}

/** Path plus the query with these changes applied (null removes a key). Keys are sorted so the same screen always has the same address; just the path when no query is left. */
export function applyQuery(path: string, search: string, changes: Record<string, string | null>): string {
  const params = new URLSearchParams(search);
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) params.delete(key);
    else params.set(key, value);
  }
  params.sort();
  const q = params.toString();
  return q ? `${path}?${q}` : path;
}

/** Whether a scroll restore can go ahead: the page is tall enough to reach `y`, or we have waited long enough and take what we can get. */
export function canRestoreScroll(y: number, scrollHeight: number, viewportHeight: number, waitedMs: number, giveUpMs = 1000): boolean {
  return y <= 0 || scrollHeight - viewportHeight >= y || waitedMs >= giveUpMs;
}

/** The title shown in the tab and read aloud on a change of screen. */
export function documentTitle(title: string | null): string {
  return title ? `${title} - GuineaPing` : "GuineaPing";
}


/** The path of an address, without query or hash; "/clinics" is the Openings home, same as "/". */
function placeOf(address: string): string {
  const path = new URL(address, "http://x").pathname;
  return path === "/clinics" ? "/" : path;
}

/** Whether a screen's back control can use history.back(): this entry was pushed by the app, and it was pushed from the very place the control names. */
export function backIsHistory(n: number, from: string | undefined, fallback: string): boolean {
  return n > 0 && from !== undefined && placeOf(from) === placeOf(fallback);
}

/** Whether leaving this screen for `toPath` should ask first: a guard is on and the path changes. A change of query or hash on the same path never asks; "/" and "/clinics" are the same place. */
export function shouldAskToLeave(fromPath: string, toPath: string, guardOn: boolean): boolean {
  return guardOn && placeOf(fromPath) !== placeOf(toPath);
}

/** After the browser's Back or Forward has already moved the address from entry `here` to entry `arrived`: how many steps history.go() needs to return to `here` (positive is forward). 0 when both are the same entry number, so there is no way to say how to get back. */
export function popReturnSteps(here: number, arrived: number): number {
  return here - arrived;
}
