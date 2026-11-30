/**
 * How Openings are put in order, and the short name an Opening has in its page's address. All of
 * it is for ordering and limiting only: what a Member reads is always the Clinic's own wording, and
 * a number worked out here (nights, pay figure, Follow-up visits) is never shown.
 */
import { followUpVisits, payAmount } from "./openings";

const NUMBER_WORDS = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const WORDS = NUMBER_WORDS.join("|");
const countOf = (text: string) => (/^\d+$/.test(text) ? Number(text) : NUMBER_WORDS.indexOf(text.toLowerCase()) + 1);

/** A figure of nights, or a range of them ("4 to 8 nights", "7-Night", "15-nights"); the night the Clinic names comes last. */
const NIGHTS = /(\d+)(?:\s*(?:-|–|to|or)\s*(\d+))?[\s-]*nights?\b/gi;
/** A total the Clinic gives: "7 stays totaling 58 nights". The total is the figure. */
const TOTAL = /\btotall?(?:ing|ed|y)?\s+(?:of\s+)?(\d+)\s*nights?\b/gi;
/**
 * What stands just before a figure of nights and says how many stays it is per: "2 separate ",
 * "1 in-house stay of ", "1, ", "one separate ", "1 overnight stay (" and a figure in days that
 * the nights go with ("1 stay of 8 Days / "). It is read from the end of what comes before.
 */
const COUNT_BEFORE = new RegExp(
  `(?<![\\w$.])(?:(up[- ]?to|at least|about|around|approximately|over|more than)\\s+)?(\\d+|${WORDS})\\s*,?\\s*(?:(?:separate|in-?house|inpatient|overnight|residential|individual)\\s+)*(?:(?:stays?|periods?)\\s*)?(?:of\\s+|\\(\\s*)?(?:(?:(up[- ]?to)\\s+)?\\d+\\s*-?\\s*days?\\s*\\/\\s*)?$`,
  "i",
);
/** "up to 6 Days / 5 nights": a most, not the stay. */
const UP_TO_BEFORE = /up[- ]?to\s+\d+\s*-?\s*days?\s*\/\s*$/i;
/** A count of overnights where no nights are given: "15 OVERNIGHTS", "1 overnight stay". */
const OVERNIGHTS = new RegExp(`(?<![\\w$.])(?:(up[- ]?to|at least|about|around|approximately|over|more than)\\s+)?(\\d+|${WORDS})\\s+overnights?\\b`, "gi");

/**
 * Nights of stay read from a Clinic's wording, so Openings can be ordered by the shortest stay.
 * Null when the wording names no night it can read. A wrong confident number is worse than null, so
 * a doubt is null, never a guess and never 0:
 * - visits are not nights, and days alone ("a 5 Day stay", "Up to 88 days") are not nights;
 * - a range counts its lowest: "4 to 8 nights" is 4;
 * - a count in front of a per-stay figure multiplies it: "2 separate 8-night stays" is 16;
 * - several stays add up: "1 stay of 4 days/3 nights, 1 stay of 3 days/2 nights" is 5;
 * - a total the Clinic gives is the figure: "7 stays totaling 58 nights" is 58;
 * - "Overnight" is one night; "15 OVERNIGHTS" is 15;
 * - "up to" anything, a plural with no count ("8-night stays") and anything it does not follow is null.
 */
export function stayNights(stay: string | null): number | null {
  const words = stay?.trim();
  if (!words) return null;
  const total = [...words.matchAll(TOTAL)];
  const rest = total.length ? words.replace(TOTAL, " ") : words;
  if (total.length) {
    // A total with another figure of nights beside it is not something to add up: leave it.
    if ([...rest.matchAll(NIGHTS)].length) return null;
    const sum = total.reduce((all, m) => all + Number(m[1]), 0);
    return sum > 0 ? sum : null;
  }
  const figures = [...words.matchAll(NIGHTS)];
  if (!figures.length) return overnights(words);
  let nights = 0;
  let from = 0;
  for (const m of figures) {
    const each = Math.min(...[m[1], m[2]].filter((n): n is string => n !== undefined).map(Number));
    const before = words.slice(from, m.index);
    from = m.index + m[0].length;
    if (UP_TO_BEFORE.test(before)) return null;
    const count = COUNT_BEFORE.exec(before);
    let stays = 1;
    if (count) {
      if (count[1] || count[3]) return null;
      stays = countOf(count[2]!);
    } else if (/^\s*stays\b/i.test(words.slice(from))) {
      // "8-night stays": how many is not said.
      return null;
    }
    if (!(each > 0) || !(stays > 0)) return null;
    nights += each * stays;
  }
  return nights > 0 ? nights : null;
}

/** Nights from "overnight" wording when no figure of nights is given: "Overnight" is 1. */
function overnights(words: string): number | null {
  const counted = [...words.matchAll(OVERNIGHTS)];
  if (counted.length) {
    if (counted.some((m) => m[1])) return null;
    const total = counted.reduce((all, m) => all + countOf(m[2]!), 0);
    return total > 0 ? total : null;
  }
  // A lone "Overnight" or "overnight stay" is one; "overnight stays" with no count is not known.
  return /\bovernight(?!s)\b/i.test(words) && !/\bovernights\b|\bstays\b/i.test(words) ? 1 : null;
}

/**
 * A 53-bit hash of text (cyrb53). It is the same in the browser and the Worker, needs no crypto
 * API, and runs at once, which is what an address worked out while rendering needs.
 */
function hash53(text: string): number {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/** A short, stable name for an Opening, for its page's address: 11 lowercase base-36 characters worked out from its id. */
export function openingRef(id: string): string {
  return hash53(id).toString(36).padStart(11, "0");
}

export const ORDERS = ["deal", "newest", "pay", "nearest"] as const;
export type Order = (typeof ORDERS)[number];
export const ORDER_LABELS: Record<Order, string> = { deal: "Best deal", newest: "Newest", pay: "Highest pay", nearest: "Nearest" };

const THEN_THE_REST = "the shortest stay, then the fewest follow-up visits, then the highest pay. An Opening that doesn't say comes after those that do.";

/** What each order does and what comes last, one or two short sentences, for the Order sheet. */
export function orderSays(by: Order, hasZip: boolean): string {
  switch (by) {
    case "deal":
      return hasZip ? `The nearest Clinic first. At the same distance: ${THEN_THE_REST}` : `Best deal needs your ZIP code for distance, so it starts with ${THEN_THE_REST}`;
    case "newest":
      return "The Openings GuineaPing saw most recently first.";
    case "pay":
      return "The highest pay figure in the Clinic's words first. Openings that name no figure come last.";
    case "nearest":
      return hasZip ? "The nearest Clinic first, then as Best deal." : "Needs your ZIP code.";
  }
}

export type Rankable = { title: string; pay: string | null; stay: string | null; firstSeenAt: string; miles: number | null };

/** Fewest first; a null (the Clinic doesn't say) after every number, and two nulls tie. */
const fewestFirst = (a: number | null, b: number | null) => (a === null ? (b === null ? 0 : 1) : b === null ? -1 : a - b);
const byTitle = (a: Rankable, b: Rankable) => a.title.localeCompare(b.title);
const newestFirst = (a: Rankable, b: Rankable) => (a.firstSeenAt < b.firstSeenAt ? 1 : a.firstSeenAt > b.firstSeenAt ? -1 : 0);
const richestFirst = (a: Rankable, b: Rankable) => (payAmount(b.pay) ?? -1) - (payAmount(a.pay) ?? -1);

/** From the stay on: the shortest, then the fewest follow-up visits, then the highest pay, then the newest, then the title. */
function fromTheStay(a: Rankable, b: Rankable): number {
  return fewestFirst(stayNights(a.stay), stayNights(b.stay)) || fewestFirst(followUpVisits(a.stay), followUpVisits(b.stay)) || richestFirst(a, b) || newestFirst(a, b) || byTitle(a, b);
}

/**
 * The Openings in the order asked for; the list given is left untouched. "deal" and "nearest" put
 * the nearest Clinic first (an Opening with no miles after those that have them, and when none has
 * any the distance ties and drops out); "deal" and "nearest" then go on alike from the stay.
 */
export function ordered<T extends Rankable>(openings: T[], by: Order): T[] {
  const compare =
    by === "newest"
      ? (a: T, b: T) => newestFirst(a, b) || byTitle(a, b)
      : by === "pay"
        ? (a: T, b: T) => richestFirst(a, b) || byTitle(a, b)
        : (a: T, b: T) => fewestFirst(a.miles, b.miles) || fromTheStay(a, b);
  return [...openings].sort(compare);
}

/** null means any distance. */
export type DistanceLimit = number | null;
export const DISTANCE_CHOICES = [10, 25, 50, 100, 250] as const;

/** Openings within the limit, and those farther, each in the order given. An Opening with no miles is always near. */
export function byDistance<T extends { miles: number | null }>(openings: T[], limit: DistanceLimit): { near: T[]; far: T[] } {
  const near: T[] = [];
  const far: T[] = [];
  for (const o of openings) (limit === null || o.miles === null || o.miles <= limit ? near : far).push(o);
  return { near, far };
}

/** An old stored order ("pay", "newest", "nearest", "clinics", null) read as an Order: "clinics" and null are "deal". */
export function orderFrom(stored: string | null): Order {
  return ORDERS.find((o) => o === stored) ?? "deal";
}
