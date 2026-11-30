/**
 * What the Openings page sends when a Member sets an Opening aside or takes a Clinic off their
 * list, and what would undo it. Kept apart from the page so the order of the requests can be
 * tested: undoing "Take off my list" has to put the Clinic back before it asks for the Push again.
 */
import type { ClinicItem, KeptList, Opening } from "../shared/api";
import { dayOf } from "../shared/days";
import type { Change as Changed } from "../shared/kept";
import { OPENING_MARK_LABELS, type OpeningMark } from "../shared/openings";
import { toApiError } from "./cache";

/** One request that changes something of the Member's: the address it is sent to, and what it says. */
export type Step = [path: string, body: object];
/** What was just done, as the bar that offers to undo it says it; the requests that undo it; and the id of what comes back on the page. */
export type Undo = { says: string; steps: Step[]; restores: string };
/**
 * One change: its requests in order, what a screen reader is told once it is made, how to undo
 * it, if it can be, and (`lands`) the id of what it brings back on the page, if it brings anything.
 */
export type Change = { steps: Step[]; heard: string; undo?: Undo; lands?: string };

/** Undoing: the requests that put things back, and where the Member lands once they have. */
export const undoing = (undo: Undo): Change => ({ steps: undo.steps, heard: "Undone.", lands: undo.restores });

/** Why a change failed, as a sentence for the Toast. */
export function failureReason(e: unknown): string {
  const { status, message } = toApiError(e);
  if (status === 401) return "Your session may have ended. Reload to sign in again.";
  // Only a fetch that got no answer is the connection; anything else with no status says its own words.
  if (status === 0 && e instanceof TypeError) return "You seem to be offline.";
  return /[.!?]$/.test(message) ? message : `${message}.`;
}

/** What the Toast says once an Opening is set aside, which way, and what that covers. */
export const setAsideSays = (title: string, mark: OpeningMark): string =>
  mark === "not_for_me" ? `Set aside, not for me: ${title}. Every group of this study at this Clinic is set aside.` : `Set aside, not this time: ${title}.`;

/** The id an Opening's card carries on the page, and a Clinic's row, so focus can be sent back to them. */
export const openingCardId = (id: string) => `opening-${id}`;
export const clinicRowId = (id: string) => `clinic-${id}`;

/**
 * Setting an Opening aside, or (with null) putting it back. Only an Opening that isn't set aside
 * can be set aside, so putting it back undoes either mark exactly.
 */
export function markChange(opening: Pick<Opening, "id" | "title">, mark: OpeningMark | null): Change {
  const step = (to: OpeningMark | null): Step => ["/api/openings/mark", { id: opening.id, mark: to }];
  if (!mark) return { steps: [step(null)], heard: `${opening.title}: put back.`, lands: openingCardId(opening.id) };
  const label = OPENING_MARK_LABELS[mark];
  return { steps: [step(mark)], heard: `${opening.title}: set aside, ${label}. Undo is available.`, undo: { says: `Set aside: ${label}.`, steps: [step(null)], restores: openingCardId(opening.id) } };
}

/**
 * Taking a Clinic off the Member's list, or putting it back. Taking it off turns its Push off for
 * good, so undoing asks for the Push again when it was on: after the Clinic is back, because the
 * server refuses a Push at a Clinic that is off the list. Putting a Clinic back from the foot of
 * the page is not an undo, and leaves the Push off, as it always has.
 */
export function offListChange(clinic: Pick<ClinicItem, "id" | "name" | "place" | "pushNew">, off: boolean): Change {
  const name = `${clinic.name}, ${clinic.place}`;
  const step = (to: boolean): Step => ["/api/clinics/off-list", { id: clinic.id, off: to }];
  if (!off) return { steps: [step(false)], heard: `${name}: put back on your list.`, lands: clinicRowId(clinic.id) };
  const back: Step[] = clinic.pushNew ? [step(false), ["/api/clinics/push", { id: clinic.id, on: true }]] : [step(false)];
  return { steps: [step(true)], heard: `${name}: taken off your list. Undo is available.`, undo: { says: `${name} taken off your list.`, steps: back, restores: clinicRowId(clinic.id) } };
}

/** A day as "November 28", with the year only when it isn't this one. */
function dayWords(day: string, today: string): string {
  const year = day.slice(0, 4) === today.slice(0, 4);
  return new Date(`${day}T12:00:00Z`).toLocaleDateString("en-US", { day: "numeric", month: "long", ...(year ? {} : { year: "numeric" }), timeZone: "UTC" });
}

/**
 * What changed in a kept Opening, in a sentence: the same words wherever it is told. The day it
 * went is the Member's own. What the Clinic's list now says is quoted as it gives it and always
 * comes last, so nothing is added inside it: "Back on the Clinic's list." goes first.
 */
export function changeSays(change: Changed, today: string): string {
  if (change.kind === "gone") return `Gone from the Clinic's list on ${dayWords(dayOf(change.goneAt), today)}.`;
  if (change.kind === "back") return "Back on the Clinic's list.";
  const dates = change.kind === "dates";
  const head = `${change.back ? "Back on the Clinic's list. " : ""}${dates ? "Dates changed." : "Study code changed."}`;
  if (change.now === null) return `${head} ${dates ? "The Clinic's list no longer gives dates." : "No study code given now."}`;
  return `${head} Now: ${change.now}`;
}

/*
 * What each change does to the cached lists, so that every screen agrees at once. Each returns
 * a new value and leaves what it was given alone; null is a list that is not loaded yet.
 */

const onOpening = (clinics: ClinicItem[] | null, id: string, edit: (o: Opening) => Opening): ClinicItem[] | null =>
  clinics && clinics.map((c) => (c.openings.some((o) => o.id === id) ? { ...c, openings: c.openings.map((o) => (o.id === id ? edit(o) : o)) } : c));

export const withKept = (clinics: ClinicItem[] | null, id: string, kept: boolean) => onOpening(clinics, id, (o) => ({ ...o, kept }));
export const withMark = (clinics: ClinicItem[] | null, id: string, mark: OpeningMark | null) => onOpening(clinics, id, (o) => ({ ...o, mark }));
export const withPush = (clinics: ClinicItem[] | null, clinicId: string, on: boolean) => clinics && clinics.map((c) => (c.id === clinicId ? { ...c, pushNew: on } : c));
/** Taking a Clinic off the list turns its Push off for good; putting it back leaves the Push as it is. */
export const withOffList = (clinics: ClinicItem[] | null, clinicId: string, off: boolean) =>
  clinics && clinics.map((c) => (c.id === clinicId ? { ...c, offList: off, pushNew: off ? false : c.pushNew } : c));

const changedIn = (openings: KeptList["openings"]) => openings.filter((o) => o.change).length;
/** The Kept list without an Opening: one that is no longer kept, or has been set aside. */
export const withoutKept = (list: KeptList | null, id: string): KeptList | null => {
  if (!list) return null;
  const openings = list.openings.filter((o) => o.id !== id);
  return { ...list, openings, changed: changedIn(openings) };
};
/** The Kept list once the Member has seen what changed in an Opening. */
export const withSeen = (list: KeptList | null, id: string): KeptList | null => {
  if (!list) return null;
  const openings = list.openings.map((o) => (o.id === id ? { ...o, change: null } : o));
  return { ...list, openings, changed: changedIn(openings) };
};
