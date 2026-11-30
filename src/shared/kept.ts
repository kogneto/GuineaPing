/**
 * How a kept Opening is told to have changed since the Member last looked at it. A Keep stores how
 * the Opening stood (`keptSeen`), and `changeSince` compares that with how it stands now. Dates and
 * codes are compared as the Clinic's words and never read as dates (ADR 0003).
 */

/** How an Opening stands: whether it is on the Clinic's list, its study code, its dates words, and the moment it was first seen. */
export type Stood = { listed: boolean; code: string | null; when: string | null; firstSeenAt: string };

/** JSON of the four values, kept apart so that a change can be named and not only noticed. */
export function keptSeen(s: Stood): string {
  return JSON.stringify([s.listed, s.code, s.when, s.firstSeenAt]);
}

export type Change = { kind: "gone"; goneOn: string } | { kind: "dates"; now: string | null; back: boolean } | { kind: "code"; now: string | null; back: boolean } | { kind: "back" };

/** The four values of a stored `seen`, or null when it is missing or is not what `keptSeen` writes. */
function readSeen(seen: string | null): Stood | null {
  if (seen === null) return null;
  let v: unknown;
  try {
    v = JSON.parse(seen);
  } catch {
    return null;
  }
  if (!Array.isArray(v) || v.length !== 4) return null;
  const [listed, code, when, firstSeenAt] = v as unknown[];
  if (typeof listed !== "boolean" || (code !== null && typeof code !== "string") || (when !== null && typeof when !== "string") || typeof firstSeenAt !== "string") return null;
  return { listed, code, when, firstSeenAt };
}

/**
 * What changed in a kept Opening since `seen`, or null when nothing did (or there is nothing to
 * compare with). The first test that holds names the kind, in this order:
 * 1. gone now and listed when seen: gone (gone in both is nothing new);
 * 2. listed now and the dates words differ (a missing value counts as different): dates;
 * 3. listed now and the code differs: code;
 * 4. listed now and gone when seen, or first-seen moved with dates and code the same: back.
 * A Clinic read moves first-seen for every change of dates or code, so first-seen is only looked
 * at after both, and a change of dates or code is never called back (unless it had also gone).
 */
export function changeSince(seen: string | null, now: Stood & { goneAt: string | null }): Change | null {
  const was = readSeen(seen);
  if (!was) return null;
  if (!now.listed) return was.listed ? { kind: "gone", goneOn: (now.goneAt ?? "").slice(0, 10) } : null;
  const back = !was.listed;
  if (now.when !== was.when) return { kind: "dates", now: now.when, back };
  if (now.code !== was.code) return { kind: "code", now: now.code, back };
  if (back || now.firstSeenAt !== was.firstSeenAt) return { kind: "back" };
  return null;
}
