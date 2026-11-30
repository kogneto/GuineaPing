/** The Profile form's own logic, apart from the screen so it can be tested: what a Profile fills in, what the form sends, when it counts as changed, and which field a problem belongs to. */
import type { Profile, Sex } from "../../shared/api";

/** What the form holds: text as typed, so a half-typed number is never turned into something else. */
export type ProfileForm = {
  birthYear: string;
  sex: Sex | "";
  zip: string;
  miles: number;
  healthy: boolean;
  conditions: string;
  feet: string;
  inches: string;
  weight: string;
  nicotine: "yes" | "no" | "";
  lastDonation: string;
};

export type ProfileField = keyof ProfileForm;

/** The distance a Profile with no ZIP code shows: the server keeps none then, and the form says 50. */
export const DEFAULT_MILES = 50;

/** Conditions are typed as one line and cut at a comma, a semicolon or a new line. */
export const splitConditions = (s: string): string[] =>
  s
    .split(/[,;\n]/)
    .map((x) => x.trim())
    .filter(Boolean);

/** The form as a saved Profile fills it in. A Member who never saved one has the server's defaults, so the same function serves both. */
export function formFrom(p: Profile): ProfileForm {
  return {
    birthYear: p.birthYear === null ? "" : String(p.birthYear),
    sex: p.sex ?? "",
    zip: p.zip ?? "",
    miles: p.miles ?? DEFAULT_MILES,
    healthy: p.healthyVolunteer,
    conditions: p.conditions.join(", "),
    feet: p.heightIn === null ? "" : String(Math.floor(p.heightIn / 12)),
    inches: p.heightIn === null ? "" : String(Math.round((p.heightIn % 12) * 10) / 10),
    weight: p.weightLb === null ? "" : String(p.weightLb),
    nicotine: p.nicotine ?? "",
    lastDonation: p.lastDonationOn ?? "",
  };
}

/** Whether the form differs from the one it was last loaded or saved as. The distance counts only with a ZIP code, as the server keeps it only then. */
export const isChanged = (now: ProfileForm, was: ProfileForm): boolean =>
  (Object.keys(was) as ProfileField[]).some((k) => (k === "miles" && now.zip.trim() === "" ? false : now[k] !== was[k]));

/**
 * What a save sends. Height is typed as feet and inches and kept as inches; text that is not a
 * number goes on as "x", so the server can say so in its own words.
 */
export function bodyFrom(f: ProfileForm) {
  const heightIn = f.feet.trim() || f.inches.trim() ? Number(f.feet.trim() || 0) * 12 + Number(f.inches.trim() || 0) : null;
  return {
    birthYear: f.birthYear.trim() || null,
    sex: f.sex || null,
    zip: f.zip.trim() || null,
    miles: f.miles,
    healthyVolunteer: f.healthy,
    conditions: splitConditions(f.conditions),
    heightIn: heightIn === null ? null : Number.isFinite(heightIn) ? heightIn : "x",
    weightLb: f.weight.trim() || null,
    nicotine: f.nicotine || null,
    lastDonationOn: f.lastDonation || null,
  };
}

/** What the server says is wrong (src/worker/profile.ts), each beginning, and the field it is about. */
const PROBLEMS: [start: string, field: ProfileField][] = [
  ["Enter the year you were born", "birthYear"],
  ["Unknown sex", "sex"],
  ["Enter a 5-digit US ZIP code", "zip"],
  ["GuineaPing doesn't know the ZIP code", "zip"],
  ["Pick one of the distances offered", "miles"],
  ["Enter your height", "feet"],
  ["Enter your weight", "weight"],
  ["Say yes or no to nicotine", "nicotine"],
  ["Enter the day of your last donation", "lastDonation"],
];

/** The field a problem the server named belongs to, or null for one that is about no field (a lapsed session, no connection). */
export function fieldOfProblem(message: string): ProfileField | null {
  return PROBLEMS.find(([start]) => message.startsWith(start))?.[1] ?? null;
}
