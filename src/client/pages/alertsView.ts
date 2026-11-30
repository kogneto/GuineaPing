/** What the Alert list shows and says, apart from the page so it can be tested. */
import type { AlertItem, AlertListItem, Mark } from "../../shared/api";
import { MARK_LABELS, byNearest } from "../../shared/plain";
import { ALERTS_URL, underAll } from "../unread";

export { ALERTS_URL };
export const PAGE = 25;
/** The most Alerts, and the most notes, the server sends: older ones are not in the list. */
export const LIST_CAP = 200;

/** Whether the list is cut at the server's limit, so the Member can be told older ones exist. */
export const listIsCut = (items: AlertListItem[]): boolean => items.filter(isAlert).length >= LIST_CAP || items.filter((i) => i.kind === "note").length >= LIST_CAP;

/** Which Alerts are shown: "all" leaves out what the Member marked "Not for me" (that has its own view). */
export type Show = "all" | Mark;

/** The view in the address, `show=`; anything else is "all". */
export function showFrom(value: string | null): Show {
  return value === "interested" || value === "not_for_me" ? value : "all";
}

export const showLabel = (show: Show): string => (show === "all" ? "All" : MARK_LABELS[show]);

export const isAlert = (i: AlertListItem): i is AlertItem => i.kind === "alert";

/** How many Alerts carry each mark. Notes are never counted. */
export function markCounts(items: AlertListItem[]): Record<Mark, number> {
  const counts = { interested: 0, not_for_me: 0 };
  for (const i of items) if (isAlert(i) && i.mark) counts[i.mark]++;
  return counts;
}

/** Under "All": every note and every Alert not marked "Not for me". Under a mark: the Alerts with it, and no notes. */
export function inView(items: AlertListItem[], show: Show): AlertListItem[] {
  return items.filter((i) => (show === "all" ? underAll(i) : isAlert(i) && i.mark === show));
}

/** Whether "Nearest first" has anything to work with: more than one Alert in the view, and one with a measured nearest site. */
export function canOrderNearest(view: AlertListItem[]): boolean {
  const alerts = view.filter(isAlert);
  return alerts.length > 1 && alerts.some((a) => a.trial.nearest);
}

/**
 * The list in the order shown: as the server sent it (newest first), or with "Nearest first" on
 * the notes first, above the Alerts, and the Alerts by their nearest site, those with none last.
 */
export function arrange(view: AlertListItem[], near: boolean): AlertListItem[] {
  if (!near || !canOrderNearest(view)) return view;
  const miles = (a: AlertItem) => a.trial.nearest?.miles ?? Infinity;
  const alerts = view.filter(isAlert).sort((a, b) => (miles(a) === miles(b) ? 0 : byNearest(a.trial, b.trial)));
  return [...view.filter((i) => i.kind === "note"), ...alerts];
}

/** What a screen reader is told when the Member picks a view: "Showing Interested, 2 Alerts". */
export function showingSays(show: Show, view: AlertListItem[]): string {
  const n = view.filter(isAlert).length;
  return `Showing ${showLabel(show)}, ${n} ${n === 1 ? "Alert" : "Alerts"}`;
}

/** What a view with nothing in it says. */
export function nothingSays(show: Show): string {
  return show === "all" ? "No Alerts here. Alerts you marked Not for me are under Not for me." : `Nothing marked ${MARK_LABELS[show]}.`;
}

/** The first few words of a note, to name its OK button: "OK, By your own dates, the waiting…". */
export function okName(message: string, words = 6): string {
  const all = message.trim().split(/\s+/);
  return `OK, ${all.slice(0, words).join(" ")}${all.length > words ? "…" : ""}`;
}

/** The Watch names on a row's foot: the first, then "+2" for the rest. Empty when there are none. */
export function watchesSay(names: string[]): string {
  if (!names.length) return "";
  return names.length === 1 ? names[0]! : `${names[0]} +${names.length - 1}`;
}

/** The Alert's own words under the facts, before when it came: who sent it, or which Watches found it. */
export function sourceSays(alert: Pick<AlertItem, "sentBy" | "watchNames">): string {
  return alert.sentBy ? `Sent by ${alert.sentBy}` : watchesSay(alert.watchNames);
}

/** The Update, as the first line of a row: "Updated 2 days ago: Now recruiting · New site near you". */
export const updateSays = (update: NonNullable<AlertItem["update"]>, ago: string): string => `Updated ${ago}: ${update.changes.join(" · ")}`;

/** The id of an Alert row's link, and of a note's OK, so focus can be sent to them. */
export const alertLinkId = (id: string) => `al-link-${id}`;
export const noteOkId = (id: string) => `al-ok-${id}`;
const focusIdOf = (i: AlertListItem): string | null => (i.kind === "alert" ? alertLinkId(i.id) : i.read ? null : noteOkId(i.id));

/** Where focus goes when the note `id` is answered: the next row's link or OK, else the one before, else null (the h1). */
export function focusAfterNote(rows: AlertListItem[], id: string): string | null {
  const at = rows.findIndex((r) => r.kind === "note" && r.id === id);
  if (at < 0) return null;
  for (let i = at + 1; i < rows.length; i++) {
    const f = focusIdOf(rows[i]!);
    if (f) return f;
  }
  for (let i = at - 1; i >= 0; i--) {
    const f = focusIdOf(rows[i]!);
    if (f) return f;
  }
  return null;
}

/** The list with one note read. */
export const withNoteRead = (list: AlertListItem[] | null, id: string): AlertListItem[] | null => list && list.map((i) => (i.kind === "note" && i.id === id ? { ...i, read: true } : i));

/**
 * The second line of the empty list: how many Watches the Member follows (null: not known yet) and
 * when ClinicalTrials.gov was last checked (null: never; undefined: not known yet, so not said).
 */
export function emptySays(followed: number | null, checked: string | null | undefined): string {
  const follows = followed === null ? "" : followed === 0 ? "You don't follow a Watch yet." : `You follow ${followed} ${followed === 1 ? "Watch" : "Watches"}.`;
  const last = checked === undefined ? "" : checked ? `ClinicalTrials.gov was last checked ${checked}.` : "ClinicalTrials.gov has not been checked yet.";
  return [follows, last].filter(Boolean).join(" ");
}
