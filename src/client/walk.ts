/**
 * The list a Member opened an Opening from, kept for the visit so the Opening page can step to the
 * previous and next one and go back to the right place. It lives in sessionStorage, so it goes
 * when the tab does; where the browser won't keep it, there is simply no walk.
 */
export type Walk = { from: string; label: string; refs: string[] };

const WALK_KEY = "guineaping.walk";
const OPENED_KEY = "guineaping.walk.opened";

/** What was stored, read as a Walk, or null when it is not one: storage can hold anything an older version or another tab left. */
export function parseWalk(stored: string | null): Walk | null {
  if (stored === null) return null;
  try {
    const value: unknown = JSON.parse(stored);
    if (typeof value !== "object" || value === null) return null;
    const { from, label, refs } = value as Record<string, unknown>;
    if (typeof from !== "string" || typeof label !== "string" || !Array.isArray(refs) || !refs.every((r) => typeof r === "string")) return null;
    return { from, label, refs: refs as string[] };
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

/** Takes an Opening out of the saved walk, for one that has just been set aside. */
export function dropFromWalk(ref: string): void {
  const walk = readWalk();
  if (walk?.refs.includes(ref)) write({ ...walk, refs: walk.refs.filter((r) => r !== ref) });
}

/** The ref of the Opening last opened from a list, so the list can bring its row back into view. */
export function lastOpened(): string | null {
  try {
    return sessionStorage.getItem(OPENED_KEY);
  } catch {
    return null;
  }
}
