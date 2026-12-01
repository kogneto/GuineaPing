/** Pure rules of the Watch editor: where a problem is drawn, what a fill would overwrite, what the buttons say. */
import type { Profile, Trial } from "../../shared/api";
import { ANY_DISTANCE_NEEDS_MORE, BAD_AGE, BAD_DISTANCE, BAD_ZIP, NEEDS_NARROWING, formError, formNeeds, newForm, type CriteriaForm } from "../../shared/criteria";

/** The fields a problem can be drawn under. */
export type EditorField = "name" | "conditions" | "zip" | "miles" | "age" | "clinics";
export type Problem = { field: EditorField | null; message: string };

export const NEEDS_NAME = "A Watch needs a name";

/** The field a message belongs to; null when it does not name one (it is then said in the action bar). */
export function placeProblem(message: string): EditorField | null {
  if (message === BAD_ZIP || message.startsWith("GuineaPing doesn't know the ZIP code")) return "zip";
  if (message === BAD_AGE) return "age";
  if (message === NEEDS_NARROWING) return "conditions";
  if (message === NEEDS_NAME || message.startsWith("Keep the name")) return "name";
  // Under "Within": that is the choice to change, or to keep by adding a word or a Clinic.
  if (message === BAD_DISTANCE || message === ANY_DISTANCE_NEEDS_MORE) return "miles";
  if (message.startsWith("Unknown Clinic") || message.startsWith("A Watch can name at most")) return "clinics";
  return null;
}

/** What stops the form being saved: a missing name first, then what formError says. Null when nothing does. */
export function formProblem(name: string, form: CriteriaForm): Problem | null {
  if (!name.trim()) return { field: "name", message: NEEDS_NAME };
  const message = formError(form);
  return message ? { field: placeProblem(message), message } : null;
}

/**
 * The fields a fill would change where the form already had something: ZIP code, distance (only with a
 * ZIP code), age, sex, and the healthy-volunteers tick, which always has a value.
 */
export function overwritten(before: CriteriaForm, after: CriteriaForm): string[] {
  const out: string[] = [];
  if (before.zip.trim() && before.zip !== after.zip) out.push("ZIP code");
  if (before.zip.trim() && before.miles !== after.miles) out.push("distance");
  if (before.age.trim() && before.age !== after.age) out.push("age");
  if (before.sex && before.sex !== after.sex) out.push("sex");
  if (before.healthy !== after.healthy) out.push("healthy-volunteers tick");
  return out;
}

/** The question asked before a fill replaces what is there. */
export function replaceAsk(labels: string[]): string {
  const list = labels.length > 1 ? `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}` : (labels[0] ?? "");
  return `This replaces the ${list} in this form with the ${labels.length > 1 ? "ones" : "one"} in your Profile. Go on?`;
}

/** The line under "Private": only when the Watch is being made private on an edit, because that ends other Members' Follows. */
export function privateSays({ editing, wasPrivate, isPrivate }: { editing: boolean; wasPrivate: boolean; isPrivate: boolean }): string | null {
  return editing && !wasPrivate && isPrivate ? "Anyone else following it will stop getting Alerts." : null;
}

/**
 * What the Recent matches sheet says while there is nothing to ask ClinicalTrials.gov about. A form set to
 * any distance is told what that needs, since "Add a ZIP code" would be wrong for it. It asks what the form
 * needs, not what stops a save: a half-typed age must not hide the answer.
 */
export function nothingToAsk(form: CriteriaForm): string {
  return formNeeds(form) === ANY_DISTANCE_NEEDS_MORE ? `${ANY_DISTANCE_NEEDS_MORE}.` : "Add a ZIP code, pick a Clinic, or type a condition or keyword, to see what it finds.";
}

/** The server lists at most this many recent matches (a page of 50), so a list this long may have been cut short. */
export const PREVIEW_CAP = 50;

export type PreviewState = { kind: "idle" } | { kind: "asking" } | { kind: "list"; trials: Trial[] } | { kind: "failed"; message: string };

/** The quiet button in the action bar: what the Watch finds now. */
export function matchButton(state: PreviewState): string {
  if (state.kind === "asking") return "Checking…";
  if (state.kind !== "list") return "See what it finds";
  const n = state.trials.length;
  if (n >= PREVIEW_CAP) return `${n} or more match now`;
  return `${n} match now`;
}

/** How many of the groups folded under More differ from a new Watch's: Phases, Kinds of study, Status, Age, Sex. */
export function moreSet(form: CriteriaForm): number {
  const blank = newForm(null);
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const groups = ["phases", "kinds", "statuses", "age", "sex"] as const;
  const held = (f: CriteriaForm, group: (typeof groups)[number]) => (group === "age" ? f.age.trim() : f[group]);
  return groups.filter((group) => !same(held(form, group), held(blank, group))).length;
}

/** Whether a Profile has anything the form can be filled from: a ZIP code, a birth year, a sex or a condition. */
export function profileHasSomething(profile: Pick<Profile, "zip" | "birthYear" | "sex" | "conditions">): boolean {
  return profile.zip !== null || profile.birthYear !== null || profile.sex !== null || profile.conditions.length > 0;
}
