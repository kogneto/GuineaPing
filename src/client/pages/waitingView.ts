/** The words and counts of the Waiting period screen, worked out from the data so they can be tested without a screen. */
import type { ClinicItem, Opening } from "../../shared/api";
import { daysUntil, isDay, sayDay } from "../../shared/days";
import { startDay, startsWithin, timeframeOf, type Timeframe } from "../../shared/openings";
import { DEFAULT_WAIT_DAYS, freeOn, type PastStudy } from "../../shared/waiting";
import { UNAPPLIED_SAYS, type DateBoxes } from "../limits";

/** Says this is the Member's own reminder and that each study sets its own rule. Shown with a Past study, where the date it is about is. */
export const CAVEAT = "This is your own reminder, worked out from the dates you gave. Each study sets its own rule, and some ask for longer, so ask the clinic before you book a screening.";
/** What a waiting period is. It is the one place the clinics' word "washout" is said. */
export const EXPLAINER = "Clinics ask you to wait between studies, often 30 days (they call it a washout). Write down a study you've done and GuineaPing works out when the wait ends. Only you see this.";

/** What a Past study is called when its label is empty. */
export const nameOf = (label: string): string => label || "A study";

/** A day as the Starts button says it: "December 18", with the year only when it is not this one. */
export const sayDayShort = (day: string, today: string): string => (day.slice(0, 4) === today.slice(0, 4) ? sayDay(day).replace(/, \d{4}$/, "") : sayDay(day));

/** The latest day any Past study keeps the Member waiting until; null when none does. */
export const waitingUntil = (studies: Pick<PastStudy, "freeOn">[], today: string): string | null => studies.map((s) => s.freeOn).filter((day) => day > today).sort().pop() ?? null;

/** The sentence at the head of the screen. */
export const periodSays = (until: string | null): string => (until ? `Your waiting period runs until ${sayDay(until)}.` : "No waiting period is running.");

/** "1 more day" or "12 more days", for a day that is still to come. */
export const daysLeftSays = (until: string, today: string): string => {
  const n = daysUntil(until, today);
  return n === 1 ? "1 more day" : `${n} more days`;
};

/**
 * The second line of the Waiting period row on You and on the Profile: "Runs until December 18, 2026",
 * "None running" or "Add a past study to get one". Null while the studies are not known, or could not be
 * loaded, so that a failed load never reads as having none.
 */
export function rowState(studies: Pick<PastStudy, "freeOn">[] | null, today: string): string | null {
  if (studies === null) return null;
  const until = waitingUntil(studies, today);
  if (until) return `Runs until ${sayDay(until)}`;
  return studies.length > 0 ? "None running" : "Add a past study to get one";
}

/** The newest ended first; the one ended the same day that keeps the Member waiting longest first. The list given is left alone. */
export const newestEnded = (studies: PastStudy[]): PastStudy[] => [...studies].sort((a, b) => b.endedOn.localeCompare(a.endedOn) || b.freeOn.localeCompare(a.freeOn));

const plural = (n: number, one: string, many: string) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;

/** A Past study's first line: the day it ended, the last dose when one is given, and how long the wait is. */
export const studyFacts = (s: Pick<PastStudy, "endedOn" | "lastDoseOn" | "waitDays">): string =>
  `Ended ${sayDay(s.endedOn)}${s.lastDoseOn ? ` · Last dose ${sayDay(s.lastDoseOn)}` : ""} · Wait ${plural(s.waitDays, "day", "days")}`;

/** A Past study's second line: whether the wait is still on. */
export const studyWhere = (s: Pick<PastStudy, "freeOn">, today: string): string => (s.freeOn > today ? `Waiting until ${sayDay(s.freeOn)}` : `Wait over since ${sayDay(s.freeOn)}`);

// ---- The form in the sheet ----

/** What the sheet's boxes hold: text as typed. */
export type StudyForm = { label: string; endedOn: string; lastDoseOn: string; waitDays: string };

export const studyFormFrom = (s: PastStudy | null): StudyForm =>
  s ? { label: s.label, endedOn: s.endedOn, lastDoseOn: s.lastDoseOn ?? "", waitDays: String(s.waitDays) } : { label: "", endedOn: "", lastDoseOn: "", waitDays: String(DEFAULT_WAIT_DAYS) };

/** What adding or changing sends. */
export const studyBody = (f: StudyForm) => ({ label: f.label, endedOn: f.endedOn, lastDoseOn: f.lastDoseOn || null, waitDays: f.waitDays.trim() });

/** The day the wait would end, from what is in the boxes, or null while they do not say yet. */
export function wouldEndOn(f: StudyForm): string | null {
  const days = /^\d{1,3}$/.test(f.waitDays.trim()) ? Number(f.waitDays.trim()) : null;
  return isDay(f.endedOn) && (!f.lastDoseOn || isDay(f.lastDoseOn)) && days !== null ? freeOn(f.endedOn, f.lastDoseOn || null, days) : null;
}

export type StudyField = "endedOn" | "lastDoseOn" | "waitDays";

/** What the server says is wrong with a Past study (src/shared/waiting.ts), and the box it is about. Other problems (50 studies kept, Not found, no connection) are about no box. */
const PROBLEMS: [start: string, field: StudyField][] = [
  ["Enter the day the study ended", "endedOn"],
  ["Enter the day of your last dose", "lastDoseOn"],
  ["Enter a waiting period in whole days", "waitDays"],
];

export function fieldOfStudyProblem(message: string): StudyField | null {
  return PROBLEMS.find(([start]) => message.startsWith(start))?.[1] ?? null;
}

/** What the Toast says once a study is added, changed or removed, with where the waiting period now stands. */
export const addedSays = (label: string, until: string | null): string => `Added ${label || "the study"}. ${periodSays(until)}`;
export const changedSays = (label: string, until: string | null): string => `Saved ${label || "the study"}. ${periodSays(until)}`;
export const removedSays = (label: string, until: string | null): string => `Removed ${label || "the study"}. ${periodSays(until)}`;

// ---- The Starts button ----

type Counted = Pick<ClinicItem, "offList"> & { openings: Pick<Opening, "mark" | "when" | "firstSeen">[] };

/**
 * The Openings a first day would hold back: of those the Member has not set aside, at Clinics still on their list, how many in all,
 * how many the day hides, and how many give no start day that can be read (they always show).
 */
export function countStarts(clinics: Counted[], frame: Timeframe): { total: number; hidden: number; noDay: number } {
  const open = clinics.filter((c) => !c.offList).flatMap((c) => c.openings.filter((o) => !o.mark));
  return { total: open.length, hidden: open.filter((o) => !startsWithin(o.when, o.firstSeen, frame)).length, noDay: open.filter((o) => startDay(o.when, o.firstSeen) === null).length };
}

/** "That hides 2 of 161. 128 don't give a start day GuineaPing can read, and always show." */
export function startsCountSays({ total, hidden, noDay }: { total: number; hidden: number; noDay: number }): string {
  const hides = hidden === 0 ? `That hides none of ${total.toLocaleString("en-US")}.` : `That hides ${hidden.toLocaleString("en-US")} of ${total.toLocaleString("en-US")}.`;
  if (noDay === 0) return hides;
  return `${hides} ${noDay === 1 ? "1 doesn't give a start day GuineaPing can read, and always shows." : `${noDay.toLocaleString("en-US")} don't give a start day GuineaPing can read, and always show.`}`;
}

/** The first day the Member already set, when pressing the button would replace it with another. */
export const startsReplaces = (boxes: DateBoxes, day: string): string | null => (boxes.from && boxes.from !== day ? boxes.from : null);

/** The button's words while no such limit is set, or while another first day is. */
export const startsButton = (day: string, today: string, replaces: string | null = null): string =>
  replaces ? `Replace your first day, ${sayDayShort(replaces, today)}, with ${sayDayShort(day, today)}` : `Only show Openings that start on or after ${sayDayShort(day, today)}`;

/** What is said once the limit is set (the Toast), and while it stays (the line above the button). */
export const startsNow = (day: string, today: string, counts: ReturnType<typeof countStarts> | null): string =>
  `Openings now start on or after ${sayDayShort(day, today)}.${counts ? ` ${startsCountSays(counts)}` : ""}`;
export const startsStays = (day: string, today: string, counts: ReturnType<typeof countStarts> | null): string =>
  `Openings are limited to those starting on or after ${sayDayShort(day, today)}.${counts ? ` ${startsCountSays(counts)}` : ""}`;

/** What the boxes hold once the first day is set: the last day is left as it is. */
export const withFirstDay = (boxes: DateBoxes, day: string): DateBoxes => ({ from: day, to: boxes.to });
/** What the boxes hold once the limit is cleared: only the first day goes. */
export const withoutFirstDay = (boxes: DateBoxes): DateBoxes => ({ from: "", to: boxes.to });
/** How the Filters sheet keeps the boxes on the phone: "first day/last day", or nothing when both are empty. */
export const encodeBoxes = (boxes: DateBoxes): string | null => (boxes.from || boxes.to ? `${boxes.from}/${boxes.to}` : null);

/**
 * Where a first day stands in the boxes: not set, set and applied, or set but not applied because
 * the last day the Member chose is before it (then the Filters words say why).
 */
export function startsState(boxes: DateBoxes, day: string, today: string): "off" | "on" | "crossed" {
  if (boxes.from !== day) return "off";
  return timeframeOf(boxes.from, boxes.to, today).unapplied === "crossed" ? "crossed" : "on";
}
export const CROSSED_SAYS = UNAPPLIED_SAYS.crossed;
