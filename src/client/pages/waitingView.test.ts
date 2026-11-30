import { describe, expect, it } from "vitest";
import type { PastStudy } from "../../shared/waiting";
import { addedSays, countStarts, daysLeftSays, encodeBoxes, fieldOfStudyProblem, newestEnded, periodSays, removedSays, rowState, sayDayShort, startsButton, startsCountSays, startsReplaces, startsNow, startsState, startsStays, studyBody, studyFacts, studyFormFrom, studyWhere, waitingUntil, withFirstDay, withoutFirstDay, wouldEndOn } from "./waitingView";

const TODAY = "2026-11-30";
const study = (over: Partial<PastStudy> = {}): PastStudy => ({ id: "a", label: "Fortrea, November", endedOn: "2026-11-18", lastDoseOn: "2026-11-12", waitDays: 30, freeOn: "2026-12-18", ...over });

describe("the waiting period", () => {
  it("runs until the latest free day still to come", () => {
    expect(waitingUntil([study({ freeOn: "2026-12-05" }), study({ freeOn: "2026-12-18" }), study({ freeOn: "2026-10-01" })], TODAY)).toBe("2026-12-18");
  });
  it("is over on the free day itself", () => {
    expect(waitingUntil([study({ freeOn: TODAY })], TODAY)).toBeNull();
    expect(waitingUntil([], TODAY)).toBeNull();
  });
  it("says it in a sentence, or says none runs", () => {
    expect(periodSays("2026-12-18")).toBe("Your waiting period runs until December 18, 2026.");
    expect(periodSays(null)).toBe("No waiting period is running.");
  });
  it("counts the days left, one day singular", () => {
    expect(daysLeftSays("2026-12-01", TODAY)).toBe("1 more day");
    expect(daysLeftSays("2026-12-18", TODAY)).toBe("18 more days");
  });
});

describe("rowState", () => {
  it("says when it runs until", () => expect(rowState([study()], TODAY)).toBe("Runs until December 18, 2026"));
  it("says none runs when every wait is over", () => expect(rowState([study({ freeOn: "2026-11-01" })], TODAY)).toBe("None running"));
  it("invites a first study when there is none", () => expect(rowState([], TODAY)).toBe("Add a past study to get one"));
  it("says nothing while the studies are not known, so a failed load never reads as having none", () => expect(rowState(null, TODAY)).toBeNull());
});

describe("a study's lines", () => {
  it("shows the last dose only when there is one, and one day in the singular", () => {
    expect(studyFacts(study())).toBe("Ended November 18, 2026 · Last dose November 12, 2026 · Wait 30 days");
    expect(studyFacts(study({ lastDoseOn: null, waitDays: 1 }))).toBe("Ended November 18, 2026 · Wait 1 day");
  });
  it("says whether the wait is on or over", () => {
    expect(studyWhere(study(), TODAY)).toBe("Waiting until December 18, 2026");
    expect(studyWhere(study({ freeOn: TODAY }), TODAY)).toBe("Wait over since November 30, 2026");
  });
  it("lists the newest ended first, and of two ended the same day the longer wait first, without changing what it was given", () => {
    const a = study({ id: "a", endedOn: "2026-10-01", freeOn: "2026-10-31" });
    const b = study({ id: "b", endedOn: "2026-11-18", freeOn: "2026-12-18" });
    const c = study({ id: "c", endedOn: "2026-11-18", freeOn: "2027-01-18" });
    const list = [a, b, c];
    expect(newestEnded(list).map((s) => s.id)).toEqual(["c", "b", "a"]);
    expect(list.map((s) => s.id)).toEqual(["a", "b", "c"]);
  });
});

describe("the form", () => {
  it("starts empty with 30 days, and holds a study as it is", () => {
    expect(studyFormFrom(null)).toEqual({ label: "", endedOn: "", lastDoseOn: "", waitDays: "30" });
    expect(studyFormFrom(study({ lastDoseOn: null }))).toEqual({ label: "Fortrea, November", endedOn: "2026-11-18", lastDoseOn: "", waitDays: "30" });
  });
  it("sends an empty last dose as null and trims the days", () => {
    expect(studyBody({ label: "x", endedOn: "2026-11-18", lastDoseOn: "", waitDays: " 30 " })).toEqual({ label: "x", endedOn: "2026-11-18", lastDoseOn: null, waitDays: "30" });
  });
  it("works out when the wait would end from the later of the two days", () => {
    expect(wouldEndOn({ label: "", endedOn: "2026-11-18", lastDoseOn: "2026-11-12", waitDays: "30" })).toBe("2026-12-18");
    expect(wouldEndOn({ label: "", endedOn: "2026-11-18", lastDoseOn: "2026-11-25", waitDays: "30" })).toBe("2026-12-25");
  });
  it("says nothing while a box is not a real answer", () => {
    expect(wouldEndOn({ label: "", endedOn: "", lastDoseOn: "", waitDays: "30" })).toBeNull();
    expect(wouldEndOn({ label: "", endedOn: "2026-11-18", lastDoseOn: "2026-13-01", waitDays: "30" })).toBeNull();
    expect(wouldEndOn({ label: "", endedOn: "2026-11-18", lastDoseOn: "", waitDays: "" })).toBeNull();
    expect(wouldEndOn({ label: "", endedOn: "2026-11-18", lastDoseOn: "", waitDays: "4000" })).toBeNull();
  });
});

describe("fieldOfStudyProblem", () => {
  it.each([
    ["Enter the day the study ended", "endedOn"],
    ["Enter the day of your last dose, or leave it empty", "lastDoseOn"],
    ["Enter a waiting period in whole days, 0 to 365", "waitDays"],
  ])("puts %j under %s", (message, field) => expect(fieldOfStudyProblem(message)).toBe(field));
  it("places no other problem", () => {
    expect(fieldOfStudyProblem("You can keep 50 past studies. Remove an old one first.")).toBeNull();
    expect(fieldOfStudyProblem("Not found")).toBeNull();
    expect(fieldOfStudyProblem("You seem to be offline.")).toBeNull();
  });
});

describe("what the Toast says", () => {
  it("names the study, or says the study when it has no name, and where the waiting period stands", () => {
    expect(addedSays("Fortrea, November", "2026-12-18")).toBe("Added Fortrea, November. Your waiting period runs until December 18, 2026.");
    expect(addedSays("", null)).toBe("Added the study. No waiting period is running.");
    expect(removedSays("Fortrea, November", null)).toBe("Removed Fortrea, November. No waiting period is running.");
  });
});

describe("the Starts button", () => {
  it("writes the day without its year while it is this year", () => {
    expect(sayDayShort("2026-12-18", TODAY)).toBe("December 18");
    expect(sayDayShort("2027-01-05", TODAY)).toBe("January 5, 2027");
    expect(startsButton("2026-12-18", TODAY)).toBe("Only show Openings that start on or after December 18");
  });
  it("says so when the button would replace a first day the Member set", () => {
    expect(startsReplaces({ from: "2027-01-05", to: "" }, "2026-12-18")).toBe("2027-01-05");
    expect(startsReplaces({ from: "2026-12-18", to: "" }, "2026-12-18")).toBeNull();
    expect(startsReplaces({ from: "", to: "2027-01-31" }, "2026-12-18")).toBeNull();
    expect(startsButton("2026-12-18", TODAY, "2027-01-05")).toBe("Replace your first day, January 5, 2027, with December 18");
  });

  // Dates are as a Clinic words them; the year is settled from the day first seen.
  const opening = (when: string | null, mark: "not_this_time" | null = null) => ({ when, firstSeen: "2026-11-20", mark });
  const clinics = [
    { offList: false, openings: [opening("Dec 02 2026 - Dec 06 2026"), opening("Dec 21 2026 - Dec 29 2026"), opening(null), opening("Dec 03 2026 - Dec 07 2026", "not_this_time")] },
    { offList: false, openings: [opening("Dec 10 2026 - Dec 14 2026"), opening("a stay in the new year")] },
    { offList: true, openings: [opening("Dec 01 2026 - Dec 02 2026")] },
  ];
  const from = { from: "2026-12-18", to: null };

  it("counts the Openings it holds back, over those not set aside and not at a Clinic off the list", () => {
    expect(countStarts(clinics, from)).toEqual({ total: 5, hidden: 2, noDay: 2 });
  });
  it("counts none held back for a day that is before them all", () => {
    expect(countStarts(clinics, { from: "2026-11-01", to: null }).hidden).toBe(0);
  });
  it("says what it hides and what always shows", () => {
    expect(startsCountSays({ total: 161, hidden: 2, noDay: 128 })).toBe("That hides 2 of 161. 128 don't give a start day GuineaPing can read, and always show.");
    expect(startsCountSays({ total: 161, hidden: 0, noDay: 1 })).toBe("That hides none of 161. 1 doesn't give a start day GuineaPing can read, and always shows.");
    expect(startsCountSays({ total: 3, hidden: 1, noDay: 0 })).toBe("That hides 1 of 3.");
  });
  it("says what it did, with the counts only when the Openings are known", () => {
    expect(startsNow("2026-12-18", TODAY, { total: 161, hidden: 2, noDay: 128 })).toBe("Openings now start on or after December 18. That hides 2 of 161. 128 don't give a start day GuineaPing can read, and always show.");
    expect(startsNow("2026-12-18", TODAY, null)).toBe("Openings now start on or after December 18.");
    expect(startsStays("2026-12-18", TODAY, null)).toBe("Openings are limited to those starting on or after December 18.");
  });
  it("sets the first day and leaves the last as it is, written as the Filters sheet writes it", () => {
    expect(withFirstDay({ from: "2026-12-01", to: "2027-01-31" }, "2026-12-18")).toEqual({ from: "2026-12-18", to: "2027-01-31" });
    expect(encodeBoxes({ from: "2026-12-18", to: "2027-01-31" })).toBe("2026-12-18/2027-01-31");
    expect(encodeBoxes({ from: "2026-12-18", to: "" })).toBe("2026-12-18/");
  });
  it("clears only the first day, and keeps nothing when no last day is left", () => {
    expect(withoutFirstDay({ from: "2026-12-18", to: "2027-01-31" })).toEqual({ from: "", to: "2027-01-31" });
    expect(encodeBoxes(withoutFirstDay({ from: "2026-12-18", to: "" }))).toBeNull();
    expect(encodeBoxes({ from: "", to: "2027-01-31" })).toBe("/2027-01-31");
  });
  it("knows whether the limit is that day, and whether a last day before it stops it applying", () => {
    expect(startsState({ from: "", to: "" }, "2026-12-18", TODAY)).toBe("off");
    expect(startsState({ from: "2026-12-01", to: "" }, "2026-12-18", TODAY)).toBe("off");
    expect(startsState({ from: "2026-12-18", to: "" }, "2026-12-18", TODAY)).toBe("on");
    expect(startsState({ from: "2026-12-18", to: "2027-01-31" }, "2026-12-18", TODAY)).toBe("on");
    expect(startsState({ from: "2026-12-18", to: "2026-12-10" }, "2026-12-18", TODAY)).toBe("crossed");
  });
});
