/** The one line of facts under a Trial's title in a list. Pure, so it can be tested. */
import type { Trial } from "../../shared/api";
import { PHASE_LABELS, agesText, kindFact, statusText } from "../../shared/plain";

/** "1 mile", "3 miles", "under 1 mile". */
export function milesWords(miles: number): string {
  if (miles < 1) return "under 1 mile";
  return `${miles.toLocaleString("en-US")} ${miles === 1 ? "mile" : "miles"}`;
}

/** The phase by name only: "Phase 1", "Phase 1/2". Its explanation is on the Alert's page. */
export function phaseName(phases: string[]): string | null {
  if (!phases.length) return null;
  if (phases.length === 1) return PHASE_LABELS[phases[0] as keyof typeof PHASE_LABELS] ?? phases[0]!;
  return `Phase ${phases.map((p) => p.replace(/^PHASE/, "")).join("/")}`;
}

/** "4 points to check", "1 point to check", or null. Lists show how many, never what they say. */
export function pointsWords(points: number | undefined): string | null {
  return points ? `${points} ${points === 1 ? "point" : "points"} to check` : null;
}

/**
 * The facts of a row, in this order and each only when the Trial has it: the nearest site and its
 * miles, the status, how many points to check, the kind of study, the phase by name, the ages.
 * The points come early so a line cut short loses the least important facts.
 */
export function rowFactParts(trial: Trial): string[] {
  const kind = kindFact(trial.kinds);
  // "No phase" is only worth the room when there is no kind to show instead.
  const phase = kind && trial.phases.join() === "NA" ? null : phaseName(trial.phases);
  const near = trial.nearest ? `Nearest: ${trial.nearest.place}, ${milesWords(trial.nearest.miles)}` : null;
  return [near, statusText(trial.status), pointsWords(trial.points), kind, phase, agesText(trial.minimumAge, trial.maximumAge)].filter((s): s is string => !!s);
}

export const rowFacts = (trial: Trial): string => rowFactParts(trial).join(" · ");
