/** The words and counts of the Clinics screen and the Clinic page, worked out from the data so they can be tested without a screen. */
import type { ClinicItem, Opening } from "../../shared/api";
import { dayOf, sayDay } from "../../shared/days";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The Openings of a Clinic that the Member has not set aside. */
export const listedOf = (clinic: Pick<ClinicItem, "openings">): Opening[] => clinic.openings.filter((o) => !o.mark);

/** "46 Clinics · 27 with Openings · Push on at 2", counted over the Clinics on the Member's list only. */
export function statusSays(clinics: Pick<ClinicItem, "offList" | "pushNew" | "openings">[]): string {
  const mine = clinics.filter((c) => !c.offList);
  const pushOn = mine.filter((c) => c.pushNew).length;
  return [plural(mine.length, "Clinic", "Clinics"), `${mine.filter((c) => listedOf(c).length > 0).length} with Openings`, pushOn ? `Push on at ${pushOn}` : "No Push on"].join(" · ");
}

/** The Clinics GuineaPing reads, then the ones the Member opens themselves; each keeps the order it came in, which is nearest first. */
export function groupClinics<T extends Pick<ClinicItem, "read">>(clinics: T[]): { read: T[]; yourself: T[] } {
  return { read: clinics.filter((c) => c.read), yourself: clinics.filter((c) => !c.read) };
}

/** What stands at the right of a Clinic's row: the Push switch, a link to its own list, or nothing. */
export function rowEnd(clinic: Pick<ClinicItem, "read" | "refused" | "pushNew" | "url">): "switch" | "list" | "none" {
  // A Clinic whose site said no keeps its switch only while the Push is on, or the Member could not turn it off.
  if (clinic.read && (!clinic.refused || clinic.pushNew)) return "switch";
  return clinic.url ? "list" : "none";
}

/** The 14px line under a Clinic's name: how far, and what GuineaPing knows of its list. `miles` is already in words ("1 mile") or null. */
export function rowSays(clinic: Pick<ClinicItem, "read" | "refused" | "lastReadAt" | "url" | "openings">, miles: string | null, fresh: number): string {
  const listed = listedOf(clinic).length;
  const state = !clinic.read
    ? clinic.url
      ? "you read this one yourself"
      : "no link yet"
    : clinic.refused
      ? "its site stopped GuineaPing reading"
      : !clinic.lastReadAt
        ? "not read yet"
        : [listed ? plural(listed, "Opening", "Openings") : "No Openings", ...(fresh ? [`${fresh} new`] : [])].join(" · ");
  return [...(miles ? [miles] : []), state].join(" · ");
}

/** The Clinic page's own sentence for where its list stands. `ago` gives the age of the last read in words. */
export function stateSays(clinic: Pick<ClinicItem, "read" | "refused" | "lastReadAt" | "url">, ago: (iso: string) => string): string {
  if (!clinic.read) return clinic.url ? "GuineaPing doesn't read this Clinic's list. Open it yourself." : "GuineaPing doesn't read this Clinic's list, and has no link to it yet.";
  if (clinic.refused) return "This Clinic's site asked GuineaPing to stop reading, so it did.";
  return clinic.lastReadAt ? `Read ${ago(clinic.lastReadAt)}.` : "Not read yet.";
}

/**
 * The line on the Clinics screen about this device, or null for nothing to say. It is for a Member who has a Push on
 * and cannot be shown to have a Device here: only the browser's own answers are used, so it never claims more than it knows.
 */
export function phoneLine(anyPushOn: boolean, support: "ok" | "needs-home-screen" | "unsupported", permission: "granted" | "denied" | "default" | null): string | null {
  if (!anyPushOn) return null;
  if (support === "needs-home-screen") return "Add GuineaPing to your Home Screen to get Pushes ›";
  if (support === "unsupported") return "This browser can't get Pushes.";
  if (permission === "denied") return "This device blocks Pushes. See Pushes ›";
  if (permission === "default") return "Turn on Pushes for this device ›";
  return null;
}

/** The control to focus when the one named `id` goes with its row: the next of `ids`, else the previous, else null. */
export function neighbourOf(ids: string[], id: string): string | null {
  const at = ids.indexOf(id);
  return at < 0 ? null : (ids[at + 1] ?? ids[at - 1] ?? null);
}

/** Under a kept Opening that has gone from the Clinic's list: when, by the Member's own day, with the year only when it is not this one. */
export function goneSays(goneAt: string, today: string): string {
  const day = dayOf(goneAt);
  const said = day.slice(0, 4) === today.slice(0, 4) ? sayDay(day).replace(/, \d{4}$/, "") : sayDay(day);
  return `Gone from the Clinic's list on ${said}.`;
}
