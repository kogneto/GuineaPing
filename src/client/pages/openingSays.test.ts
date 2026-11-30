import { describe, expect, it } from "vitest";
import { openingRef } from "../../shared/deal";
import { changeSays, findOpening, firstSeenSays, sayDayShort, waitingLine } from "./openingSays";

describe("sayDayShort", () => {
  it("leaves the year out for this year only", () => {
    expect(sayDayShort("2026-11-28", "2026-11-30")).toBe("November 28");
    expect(sayDayShort("2025-12-03", "2026-11-30")).toBe("December 3, 2025");
  });
});

describe("changeSays", () => {
  const today = "2026-11-30";
  it("says a gone Opening", () => expect(changeSays({ kind: "gone", goneOn: "2026-11-28" }, today)).toBe("Gone from the Clinic's list on November 28."));
  it("says new dates, or none", () => {
    expect(changeSays({ kind: "dates", now: "Dec 03 2026 - Dec 29 2026", back: false }, today)).toBe("Dates changed. Now: Dec 03 2026 - Dec 29 2026.");
    expect(changeSays({ kind: "dates", now: null, back: true }, today)).toBe("Dates changed. The Clinic's list no longer gives dates. Back on the Clinic's list.");
  });
  it("says a new study code, or none", () => {
    expect(changeSays({ kind: "code", now: "781236 3", back: true }, today)).toBe("Study code changed. Now: 781236 3. Back on the Clinic's list.");
    expect(changeSays({ kind: "code", now: null, back: false }, today)).toBe("Study code changed. No study code given now.");
  });
  it("says it is back", () => expect(changeSays({ kind: "back" }, today)).toBe("Back on the Clinic's list."));
});

describe("waitingLine", () => {
  it("names the last day of the waiting periods still running", () => {
    expect(waitingLine([{ freeOn: "2026-12-18" }, { freeOn: "2026-12-01" }], "2026-11-30")).toBe("Your waiting period runs until December 18, 2026.");
  });
  it("says nothing once they have all ended, or when there are none", () => {
    expect(waitingLine([{ freeOn: "2026-11-30" }], "2026-11-30")).toBeNull();
    expect(waitingLine([], "2026-11-30")).toBeNull();
  });
});

describe("firstSeenSays", () => {
  it("never names a day still to come", () => {
    expect(firstSeenSays("2999-01-01T12:00:00.000Z", "2026-11-30")).toBe("First seen today");
    expect(firstSeenSays("2026-11-18T12:00:00.000Z", "2026-11-30")).toBe("First seen 12 days ago");
  });
});

describe("findOpening", () => {
  const opening = { id: "a:/x", title: "T", kept: false };
  const clinic = { id: "c", name: "C", place: "P", openings: [opening] };
  const gone = { ...opening, id: "a:/gone", clinic: { id: "c", name: "C", place: "P", url: null, miles: null }, goneAt: "2026-11-28T01:00:00.000Z", change: { kind: "gone", goneOn: "2026-11-28" } };
  const kept = { openings: [gone], changed: 1, offList: 0 };
  it("finds an Opening on a Clinic's list, with its Clinic", () => {
    const view = findOpening(openingRef("a:/x"), [clinic] as never, null);
    expect(view?.clinicItem?.id).toBe("c");
    expect(view?.goneAt).toBeNull();
  });
  it("finds one that has gone from the list in the kept list, with what changed", () => {
    const view = findOpening(openingRef("a:/gone"), [clinic] as never, kept as never);
    expect(view?.goneAt).toBe("2026-11-28T01:00:00.000Z");
    expect(view?.change).toEqual({ kind: "gone", goneOn: "2026-11-28" });
  });
  it("finds nothing for another ref", () => expect(findOpening("nope", [clinic] as never, kept as never)).toBeNull());
});
