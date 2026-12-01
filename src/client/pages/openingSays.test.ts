import { describe, expect, it } from "vitest";
import { openingRef } from "../../shared/deal";
import { findOpening, firstSeenSays, goneSays, pushFailedSays, sayDayShort, setAsideRefs, waitingLine } from "./openingSays";

describe("sayDayShort", () => {
  it("leaves the year out for this year only", () => {
    expect(sayDayShort("2026-11-28", "2026-11-30")).toBe("November 28");
    expect(sayDayShort("2025-12-03", "2026-11-30")).toBe("December 3, 2025");
  });
});

describe("goneSays", () => {
  it("says the day in the Member's own day, the year only when it is not this year", () => {
    expect(goneSays("2026-11-28T12:00:00.000Z", "2026-11-30")).toBe("Gone from the Clinic's list on November 28.");
    expect(goneSays("2025-12-03T12:00:00.000Z", "2026-11-30")).toBe("Gone from the Clinic's list on December 3, 2025.");
  });
});

describe("setAsideRefs", () => {
  const mk = (id: string, mark: string | null) => ({ id, mark });
  const clinics = [{ openings: [mk("a:/1", null), mk("a:/2", "not_for_me")] }, { openings: [mk("b:/3", "not_this_time")] }];
  it("names the refs whose Opening is set aside now", () => {
    expect(setAsideRefs([openingRef("a:/1"), openingRef("a:/2"), openingRef("b:/3"), "gone"], clinics as never)).toEqual([openingRef("a:/2"), openingRef("b:/3")]);
  });
});

describe("waitingLine", () => {
  it("names the last day of the waiting periods still running", () => {
    expect(waitingLine([{ freeOn: "2026-12-18" }, { freeOn: "2026-12-01" }], "2026-11-30")).toBe("By your own dates, your waiting period runs until December 18, 2026.");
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
  const gone = { ...opening, id: "a:/gone", clinic: { id: "c", name: "C", place: "P", url: null, miles: null }, goneAt: "2026-11-28T01:00:00.000Z", change: { kind: "gone", goneAt: "2026-11-28T01:00:00.000Z" } };
  const kept = { openings: [gone], changed: 1, offList: 0 };
  it("finds an Opening on a Clinic's list, with its Clinic", () => {
    const view = findOpening(openingRef("a:/x"), [clinic] as never, null);
    expect(view?.clinicItem?.id).toBe("c");
    expect(view?.goneAt).toBeNull();
  });
  it("finds one that has gone from the list in the kept list, with what changed", () => {
    const view = findOpening(openingRef("a:/gone"), [clinic] as never, kept as never);
    expect(view?.goneAt).toBe("2026-11-28T01:00:00.000Z");
    expect(view?.change).toEqual({ kind: "gone", goneAt: "2026-11-28T01:00:00.000Z" });
  });
  it("finds nothing for another ref", () => expect(findOpening("nope", [clinic] as never, kept as never)).toBeNull());
});

describe("the line under a Push switch that could not be changed", () => {
  it("says which way it was going and what to do", () => {
    expect(pushFailedSays(true)).toBe("Couldn't turn the Push on. Try the switch again.");
    expect(pushFailedSays(false)).toBe("Couldn't turn the Push off. Try the switch again.");
  });
});
