/** The words and small rules of the Alert page that need no screen: kept here so they can be tested. */
import type { AlertItem, AlertListItem, Mark, Trial } from "../../shared/api";
import { isDay, sayDay } from "../../shared/days";
import { MARK_LABELS, agesText, kindsText, phaseText, sexText, statusText } from "../../shared/plain";

/** A site as the page names it: ClinicalTrials.gov's "Dallas, Texas, United States" is "Dallas, Texas" for a Member in the United States. */
export const siteName = (site: string): string => site.replace(/, United States$/, "");

const milesSays = (miles: number): string => (miles < 1 ? "under 1 mile" : miles === 1 ? "1 mile" : `${miles} miles`);

function listSites(sites: string[], shown: number): string {
  return sites.slice(0, shown).join("; ") + (sites.length > shown ? ` and ${sites.length - shown} more` : "");
}

/** "Nearest site: Madison, Wisconsin, 3 miles. Also Dallas, Texas." Two more sites are named, then "and 4 more". With no nearest site: "Sites: …". Null when the listing names none. */
export function nearestSays(trial: Pick<Trial, "locations"> & { nearest?: Trial["nearest"] }): string | null {
  const sites = trial.locations.map(siteName);
  if (!trial.nearest) return sites.length ? `Sites: ${listSites(sites, 3)}.` : null;
  const { place, miles } = trial.nearest;
  const at = sites.indexOf(place);
  const others = at < 0 ? sites : sites.filter((_, i) => i !== at);
  return `Nearest site: ${place}, ${milesSays(miles)}.${others.length ? ` Also ${listSites(others, 2)}.` : ""}`;
}

/** "Recruiting now · Phase 1 (…) · Tests a drug · Ages 18–55 · Healthy volunteers welcome": the phase in full. */
export function factsSays(trial: Trial): string {
  return [
    statusText(trial.status),
    phaseText(trial.phases),
    kindsText(trial.kinds),
    agesText(trial.minimumAge, trial.maximumAge),
    sexText(trial.eligibility?.sex ?? ""),
    trial.eligibility?.healthyVolunteers ? "Healthy volunteers welcome" : null,
  ]
    .filter((s): s is string => !!s)
    .join(" · ");
}

/** “A”, “A” and “B”, “A”, “B” and “C”. */
const quoted = (names: string[]): string => {
  const q = names.map((n) => `“${n}”`);
  return q.length < 2 ? q.join("") : `${q.slice(0, -1).join(", ")} and ${q[q.length - 1]}`;
};

/** The muted line: who found or sent it, when the Trial was first posted, and its NCT ID. */
export function foundBySays(alert: Pick<AlertItem, "watchNames" | "sentBy">, trial: Pick<Trial, "firstPosted" | "nctId">): string {
  const parts = [
    alert.watchNames.length ? `Found by the ${alert.watchNames.length === 1 ? "Watch" : "Watches"} ${quoted(alert.watchNames)}` : null,
    alert.sentBy ? `Sent by ${alert.sentBy}` : null,
    `first posted ${isDay(trial.firstPosted) ? sayDay(trial.firstPosted) : trial.firstPosted}`,
    trial.nctId,
  ].filter((s): s is string => !!s);
  return parts.join(" · ").replace(/^./, (c) => c.toUpperCase());
}

/** What the Toast says once a mark is set (`on`) or taken off. `was` is the mark the Alert had before. */
export function markSays(mark: Mark, on: boolean, was: Mark | null): string {
  if (!on) return mark === "not_for_me" ? "No longer Not for me. Updates are on again." : `No longer ${MARK_LABELS[mark]}.`;
  if (mark === "not_for_me") return "Marked Not for me. This Trial gets no more Updates.";
  return was === "not_for_me" ? `Marked ${MARK_LABELS[mark]}. Updates are on again.` : `Marked ${MARK_LABELS[mark]}.`;
}

/** After Undo of "Not for me": the mark is back to what it was. */
export const undoneSays = (was: Mark | null): string => (was ? `Back to ${MARK_LABELS[was]}. Updates are on again.` : "No longer Not for me. Updates are on again.");

/** The Toast for a mark that could not be saved. `reason` is the sentence `failureReason` gives. */
export const markFailedSays = (mark: Mark, on: boolean, reason: string): string =>
  `${on ? `Couldn't mark this ${MARK_LABELS[mark]}.` : `Couldn't take off ${MARK_LABELS[mark]}.`} ${reason}`;

/** Whether a draft differs from the saved note, as the server sees it: it trims both ends. */
export const noteChanged = (draft: string, saved: string): boolean => draft.trim() !== saved.trim();

export const noteSavedSays = (saved: string): string => (saved.trim() ? "Note saved." : "Note removed.");
export const noteFailedSays = (reason: string): string => `Couldn't save your note. ${reason}`;
export const sentSays = (email: string): string => `Sent to ${email.trim()}.`;
export const sendFailedSays = (reason: string): string => `Couldn't send it. ${reason}`;

/** The Update line: "Updated 2 days ago: Now recruiting · New site within 50 miles: Madison, Wisconsin (3 mi)". */
export const updateSays = (update: { changes: string[] }, ago: string): string => `Updated ${ago}: ${update.changes.join(" · ")}`;

/** The mark an Alert gets when `pressed` is pressed: pressing the mark it has takes it off. */
export const markAfter = (current: Mark | null, pressed: Mark): Mark | null => (current === pressed ? null : pressed);

/** The cached Alert list with what a change to one Alert touched copied in: the list's own Trial (shorter, with its count of points) is left as it is. Null stays null. */
export function withAlertChange(list: AlertListItem[] | null, changed: Pick<AlertItem, "id" | "mark" | "note" | "read">): AlertListItem[] | null {
  if (!list) return null;
  return list.map((i) => (i.kind === "alert" && i.id === changed.id ? { ...i, mark: changed.mark, note: changed.note, read: changed.read } : i));
}
