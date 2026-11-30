/**
 * The list a Member opened an Opening from, kept for the visit so the Opening page can step to the
 * previous and next one and go back to the right place. It lives in sessionStorage, so it goes
 * when the tab does; where the browser won't keep it, there is simply no walk.
 */
/** `more` is true when the list the walk came from had rows not yet shown, so its count is of what was shown. */
export type Walk = { from: string; label: string; refs: string[]; more?: boolean };

const WALK_KEY = "guineaping.walk";
const OPENED_KEY = "guineaping.walk.opened";

/** What was stored, read as a Walk, or null when it is not one: storage can hold anything an older version or another tab left. */
export function parseWalk(stored: string | null): Walk | null {
  if (stored === null) return null;
  try {
    const value: unknown = JSON.parse(stored);
    if (typeof value !== "object" || value === null) return null;
    const { from, label, refs, more } = value as Record<string, unknown>;
    if (typeof from !== "string" || typeof label !== "string" || !Array.isArray(refs) || !refs.every((r) => typeof r === "string")) return null;
    return { from, label, refs: refs as string[], ...(more === true ? { more } : {}) };
  } catch {
    return null;
  }
}

function write(walk: Walk): void {
  try {
    sessionStorage.setItem(WALK_KEY, JSON.stringify(walk));
  } catch {
    // The Opening page then has no previous and next, and goes back to the list by the usual way.
  }
}

/** Keeps the list as it is on screen, and which of its Openings was opened. */
export function saveWalk(walk: Walk, opened: string): void {
  write(walk);
  try {
    sessionStorage.setItem(OPENED_KEY, opened);
  } catch {
    // The list then does not scroll back to the row.
  }
}

export function readWalk(): Walk | null {
  try {
    return parseWalk(sessionStorage.getItem(WALK_KEY));
  } catch {
    return null;
  }
}

/** The walk without these refs. */
export const withoutRefs = (walk: Walk, drop: readonly string[]): Walk => ({ ...walk, refs: walk.refs.filter((r) => !drop.includes(r)) });

/** The walk with a ref back at its old place (at the end when the walk has got shorter than that); the walk itself when it has the ref. */
export function withRefAt(walk: Walk, ref: string, index: number): Walk {
  if (walk.refs.includes(ref)) return walk;
  const refs = [...walk.refs];
  refs.splice(Math.min(Math.max(index, 0), refs.length), 0, ref);
  return { ...walk, refs };
}

/** The first ref after a place that is not among those dropped, or undefined when none is left. */
export const nextAfter = (refs: readonly string[], at: number, dropped: readonly string[]): string | undefined => refs.slice(at + 1).find((r) => !dropped.includes(r));

/** Takes Openings out of the saved walk, for ones that have just been set aside. */
export function dropFromWalk(...refs: string[]): void {
  const walk = readWalk();
  if (walk?.refs.some((r) => refs.includes(r))) write(withoutRefs(walk, refs));
}

/** Puts an Opening back in the saved walk at its old place, for one whose setting aside has been undone. */
export function restoreInWalk(ref: string, index: number): void {
  const walk = readWalk();
  if (walk && !walk.refs.includes(ref)) write(withRefAt(walk, ref, index));
}

/** The saved walk when this Opening is in it; otherwise there is no walk for this page (it was left by another list). */
export function walkOf(ref: string): Walk | null {
  const walk = readWalk();
  return walk?.refs.includes(ref) ? walk : null;
}

/** The ref of the Opening last opened from a list, so the list can bring its row back into view. */
export function lastOpened(): string | null {
  try {
    return sessionStorage.getItem(OPENED_KEY);
  } catch {
    return null;
  }
}
