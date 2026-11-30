/**
 * What the Openings home remembers on this phone or computer: the order, how far, which dates an
 * Opening may start between and how many Follow-up visits it may ask for. Each is a choice the
 * Member made, kept until they change it; the dates until their last day has passed.
 */
import { todayHere } from "../shared/days";
import { DISTANCE_CHOICES, type DistanceLimit } from "../shared/deal";
import { FOLLOW_UP_LIMITS, timeframeOf, type FollowUpLimit, type Unapplied } from "../shared/openings";

/** What the Member last chose on this device under `key`: null if nothing, or if the browser won't say. */
export function remembered(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Keeps a choice on this device, or forgets it when given null. */
export function remember(key: string, choice: string | null): void {
  try {
    if (choice === null) localStorage.removeItem(key);
    else localStorage.setItem(key, choice);
  } catch {
    // The choice just isn't remembered.
  }
}

// A new key, not the old page's "guineaping.clinics.view": every phone starts on Best deal once, and what the Member then chooses is kept.
export const VIEW_KEY = "guineaping.openings.order";
export const DISTANCE_KEY = "guineaping.openings.distance";
export const FOLLOW_UPS_KEY = "guineaping.clinics.followUps";
export const STARTS_KEY = "guineaping.clinics.starts";

/**
 * How far the Member chose on this device: "any" is no limit (null), a number from the choices is
 * that many miles, and anything else, or nothing, is undefined: they have not chosen.
 */
export function distanceChosen(stored: string | null): DistanceLimit | undefined {
  if (stored === "any") return null;
  return DISTANCE_CHOICES.find((n) => String(n) === stored);
}

/**
 * The distance to apply. What the Member chose wins. Otherwise their Profile's miles, 50 when it
 * has a ZIP code and no miles; with no ZIP code there is no distance to measure, so no limit.
 */
export function distanceLimit(chosen: DistanceLimit | undefined, hasZip: boolean, profileMiles: number | null): DistanceLimit {
  if (chosen !== undefined) return chosen;
  return hasZip ? (profileMiles ?? 50) : null;
}

/** The limit on Follow-up visits the Member last chose on this device, or none. */
export function rememberedFollowUps(): FollowUpLimit | null {
  const was = remembered(FOLLOW_UPS_KEY);
  return FOLLOW_UP_LIMITS.find((n) => String(n) === was) ?? null;
}
export const followUpsLabel = (most: FollowUpLimit | null) => (most === null ? "Any" : most === 0 ? "None" : `Up to ${most}`);

/** What the two date boxes hold, as the browser writes it: a day as YYYY-MM-DD, or nothing. */
export type DateBoxes = { from: string; to: string };
export const EMPTY_BOXES: DateBoxes = { from: "", to: "" };

/**
 * What the Member last put in the date boxes on this device, kept as "first day/last day". A box
 * left half typed comes back empty, and so do both once the last day has passed: those are done with.
 */
export function rememberedDates(today = todayHere()): DateBoxes {
  const [from = "", to = ""] = (remembered(STARTS_KEY) ?? "").split("/");
  if (timeframeOf(from, to, today).unapplied === "passed") return EMPTY_BOXES;
  const whole = (box: string) => (timeframeOf(box, "", today).frame.from === box ? box : "");
  return { from: whole(from), to: whole(to) };
}

/** Why the dates in the boxes are not applied, said where the Member sees them. */
export const UNAPPLIED_SAYS: Record<Exclude<Unapplied, null>, string> = {
  crossed: "The first date is after the last, so these dates are not applied.",
  passed: "The last of these dates has passed, so they are no longer applied.",
};
