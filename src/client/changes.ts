/**
 * What the Openings page sends when a Member sets an Opening aside or takes a Clinic off their
 * list, and what would undo it. Kept apart from the page so the order of the requests can be
 * tested: undoing "Take off my list" has to put the Clinic back before it asks for the Push again.
 */
import type { ClinicItem, Opening } from "../shared/api";
import { OPENING_MARK_LABELS, type OpeningMark } from "../shared/openings";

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
