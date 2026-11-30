/** What the Opening page says, and how it finds its Opening: the parts that are plain functions. */
import type { ClinicItem, KeptList, KeptOpening, Opening } from "../../shared/api";
import { dayOf, daysAgo, sayDay } from "../../shared/days";
import { openingRef as refOf } from "../../shared/deal";
import type { Change } from "../../shared/kept";
import type { OpeningMark } from "../../shared/openings";
import type { PastStudy } from "../../shared/waiting";

/** A plain day as a person says it; the year only when it is not this year ("November 28", "December 3, 2027"). */
export function sayDayShort(day: string, today: string): string {
  const said = sayDay(day);
  return day.slice(0, 4) === today.slice(0, 4) ? said.replace(/, \d{4}$/, "") : said;
}

/** The Clinic's words as the end of a sentence: closed with a full stop unless they end in a mark already. */
const closed = (words: string): string => (/[.!?]$/.test(words) ? words : `${words}.`);

/** What changed in a kept Opening, in the words the page shows under its top. */
export function changeSays(change: Change, today: string): string {
  const back = " Back on the Clinic's list.";
  switch (change.kind) {
    case "gone":
      return `Gone from the Clinic's list on ${sayDayShort(change.goneOn, today)}.`;
    case "dates":
      return (change.now ? `Dates changed. Now: ${closed(change.now)}` : "Dates changed. The Clinic's list no longer gives dates.") + (change.back ? back : "");
    case "code":
      return (change.now ? `Study code changed. Now: ${closed(change.now)}` : "Study code changed. No study code given now.") + (change.back ? back : "");
    case "back":
      return "Back on the Clinic's list.";
  }
}

/** The last day of the Member's waiting periods, when one has not ended yet; null otherwise. */
export function waitingLine(studies: Pick<PastStudy, "freeOn">[], today: string): string | null {
  const last = studies.map((s) => s.freeOn).filter((day) => day > today).sort().pop();
  return last ? `Your waiting period runs until ${sayDay(last)}.` : null;
}

/** "First seen today", "First seen 12 days ago": the Member's own day, and never a day still to come, as a phone whose clock runs behind would say. */
export function firstSeenSays(firstSeenAt: string, today: string): string {
  const seen = dayOf(firstSeenAt);
  return `First seen ${daysAgo(seen > today ? today : seen, today)}`;
}

export const MARK_MEANS: Record<OpeningMark, (where: string) => string> = {
  not_this_time: () => "It shows again if the Clinic lists it with new dates or a new group.",
  not_for_me: (where) => `It hides this study at ${where}, every group, now and later.`,
};

export type View = {
  opening: Opening;
  clinic: { id: string; name: string; place: string; miles: number | null; url: string | null };
  /** The Clinic as the Member's list has it, for its Push; null when only the kept list has the Opening. */
  clinicItem: ClinicItem | null;
  goneAt: string | null;
  change: Change | null;
};

/** The Opening the address names: from the Clinics when it is on a Clinic's list, else from the kept list, which still has it once the Clinic has taken it down. */
export function findOpening(ref: string, clinics: ClinicItem[] | null, kept: KeptList | null): View | null {
  const keptEntry = kept?.openings.find((o) => refOf(o.id) === ref) as KeptOpening | undefined;
  for (const clinic of clinics ?? []) {
    const opening = clinic.openings.find((o) => refOf(o.id) === ref);
    if (opening) return { opening, clinic, clinicItem: clinic, goneAt: keptEntry?.goneAt ?? null, change: keptEntry?.change ?? null };
  }
  if (!keptEntry) return null;
  return { opening: keptEntry, clinic: keptEntry.clinic, clinicItem: clinics?.find((c) => c.id === keptEntry.clinic.id) ?? null, goneAt: keptEntry.goneAt, change: keptEntry.change };
}
