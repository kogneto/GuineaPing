/**
 * The words and the small rules of the Watches list and a Watch's page, kept apart from the screens so
 * they can be tested: what the Toast says, what a Watch alerts on, how Recent matches are ordered and
 * cut, and what a follow or an unfollow does to the cached Watches.
 */
import type { Trial, Watch } from "../../shared/api";
import { isDay, sayDay } from "../../shared/days";
import { byNearest, locationsText } from "../../shared/plain";
import { PREVIEW_CAP } from "./watchEditor";

export const WATCHES_URL = "/api/watches";
export const watchUrl = (id: string) => `/api/watches/${id}`;
export const recentUrl = (id: string) => `/api/watches/${id}/recent`;

/** How many Recent matches show at first, and how many more each press adds. */
export const PAGE = 25;

/** What a Watch sends Alerts for, which depends on whether it could record every Trial it matches. */
export const ALERTS_ON = {
  all: "This Watch alerts on any trial that starts to match from now on, including one posted long ago that changes, such as adding a site or reopening.",
  recent: "This Watch matches more than 1,000 trials, so it alerts only on newly posted ones. An older trial that changes and starts to match is missed; narrow the Watch to catch those.",
  unknown: "It alerts on newly posted trials. At the next hourly Check GuineaPing works out whether it can also catch older trials that change.",
};

export const alertsOn = (knows: Watch["knows"]): string => ALERTS_ON[knows ?? "unknown"];

/** The line above Recent matches. */
export const RECENT_SAYS = "Trials first posted in the last 30 days. These don't send Alerts.";

export const FOLLOW_SAYS = "Follow a Watch to get an Alert when it finds a new Trial.";

/** What the Toast says once a Watch is followed or unfollowed. */
export const followSays = (name: string, on: boolean): string => (on ? `Following ${name}.` : `Stopped following ${name}.`);

/** What the Toast says when it could not be, then why (`reason` is a sentence). */
export const followFailedSays = (name: string, on: boolean, reason: string): string => `Couldn't ${on ? "follow" : "stop following"} ${name}. ${reason}`;

/** The sentence about a Watch that ClinicalTrials.gov has not answered for. Only its Owner is told what to try. */
export const failingSays = (isOwner: boolean): string =>
  `GuineaPing hasn't been able to check this Watch for over a day. It keeps trying every hour and will catch up on anything it missed.${isOwner ? " If this goes on, try editing its conditions or keywords." : ""}`;

export const PRIVATE_SAYS = "This is a Private watch. Only you can see or follow it.";

/** A Watch's tags, in the order the list shows them. */
export function tagsOf(w: Pick<Watch, "private" | "isOwner" | "failing">): string[] {
  return [w.private && "Private", w.isOwner && "Yours", w.failing && "Not checked lately"].filter((t): t is string => !!t);
}

// ---- What a follow does to the cached Watches ----

/** The list with one Watch replaced by the server's answer. Null (not loaded) stays null. */
export const withWatch = (list: Watch[] | null, fresh: Watch): Watch[] | null => list && list.map((w) => (w.id === fresh.id ? fresh : w));

/** The list with one Watch followed or not. */
export const withFollowing = (list: Watch[] | null, id: string, following: boolean): Watch[] | null => list && list.map((w) => (w.id === id ? { ...w, following } : w));

/** A Watch followed or not; null (not loaded) stays null. */
export const followingOne = (watch: Watch | null, following: boolean): Watch | null => watch && { ...watch, following };

// ---- Recent matches ----

/** "Nearest first" is offered only when a Trial has a measured nearest site and there is more than one Trial. */
export const canSortNearest = (trials: Trial[]): boolean => trials.length > 1 && trials.some((t) => !!t.nearest);

/** The order shown: the server's (newest first), or nearest first, a Trial with no distance last. */
export const inOrder = (trials: Trial[], nearest: boolean): Trial[] => (nearest && canSortNearest(trials) ? [...trials].sort(byNearest) : trials);

/** How many rows to show, from the address's `n`: at least a page, whatever the address says. */
export const shownCount = (n: string | null): number => Math.max(PAGE, Math.floor(Number(n)) || PAGE);

/** The words of the button that shows the next page, or null when everything is shown. */
export const moreSays = (total: number, shown: number): string | null => (total > shown ? `Show ${Math.min(PAGE, total - shown)} more` : null);

/** The foot of a Recent match: "First posted November 20, 2026 · NCT07990001". A date that is not a day shows as it came. */
export const postedSays = (t: Pick<Trial, "firstPosted" | "nctId">): string => `First posted ${isDay(t.firstPosted) ? sayDay(t.firstPosted) : t.firstPosted} · ${t.nctId}`;

/** Said under the last row when the server gave all it does, so there may be more matches than are shown. */
export const capSays = (total: number): string | null => (total >= PREVIEW_CAP ? `These are the ${PREVIEW_CAP} newest. There may be more. Narrow the Watch to see fewer.` : null);

/**
 * The sites a Recent match's row adds under its facts: all of them when the Trial has several, and
 * the only one when the facts could not name a nearest site (there is no ZIP code to measure from),
 * so a row never leaves out where the Trial is.
 */
export function sitesSay(trial: Pick<Trial, "locations" | "nearest">): string | null {
  const n = trial.locations.length;
  return n > 1 || (n === 1 && !trial.nearest) ? locationsText(trial.locations) : null;
}
