import { describe, expect, it } from "vitest";
import { changeSince, keptSeen, type Stood } from "./kept";

const T1 = "2026-11-22T09:47:00.000Z";
const T2 = "2026-11-24T09:47:00.000Z";
const stood = (over: Partial<Stood> = {}): Stood => ({ listed: true, code: "778951 9b", when: "Dec 07 - Dec 16", firstSeenAt: T1, ...over });
const now = (over: Partial<Stood & { goneAt: string | null }> = {}) => ({ ...stood(), goneAt: null, ...over });
const seenAs = (over: Partial<Stood> = {}) => keptSeen(stood(over));

describe("keptSeen", () => {
  it("keeps the four values apart, in order", () => {
    expect(JSON.parse(keptSeen(stood()))).toEqual([true, "778951 9b", "Dec 07 - Dec 16", T1]);
    expect(JSON.parse(keptSeen(stood({ listed: false, code: null, when: null })))).toEqual([false, null, null, T1]);
  });
});

describe("changeSince", () => {
  it("names an Opening that is gone now and was listed when seen, with the moment it went", () => {
    expect(changeSince(seenAs(), now({ listed: false, goneAt: "2026-11-28T10:00:00.000Z" }))).toEqual({ kind: "gone", goneAt: "2026-11-28T10:00:00.000Z" });
  });

  it("names nothing when it was gone when seen and still is", () => {
    expect(changeSince(seenAs({ listed: false }), now({ listed: false, goneAt: "2026-11-28T10:00:00.000Z" }))).toBeNull();
  });

  it("names nothing when it stands as it stood", () => {
    expect(changeSince(seenAs(), now())).toBeNull();
  });

  it("calls it back when first-seen moved alone", () => {
    expect(changeSince(seenAs(), now({ firstSeenAt: T2 }))).toEqual({ kind: "back" });
  });

  it("calls it back when it went and returned with the same words", () => {
    expect(changeSince(seenAs({ listed: false }), now())).toEqual({ kind: "back" });
  });

  it("names new dates, and adds that it is back, when it went and returned with new dates", () => {
    expect(changeSince(seenAs({ listed: false }), now({ when: "Jan 04 - Jan 12", firstSeenAt: T2 }))).toEqual({ kind: "dates", now: "Jan 04 - Jan 12", back: true });
  });

  it("names new dates, never back, when dates changed and first-seen moved as a Clinic read leaves it", () => {
    expect(changeSince(seenAs(), now({ when: "Jan 04 - Jan 12", firstSeenAt: T2 }))).toEqual({ kind: "dates", now: "Jan 04 - Jan 12", back: false });
  });

  it("names dates that were removed", () => {
    expect(changeSince(seenAs(), now({ when: null }))).toEqual({ kind: "dates", now: null, back: false });
  });

  it("names a new study code, never back, when the code changed and first-seen moved", () => {
    expect(changeSince(seenAs(), now({ code: "778951 10a", firstSeenAt: T2 }))).toEqual({ kind: "code", now: "778951 10a", back: false });
  });

  it("names the dates when dates and code both changed", () => {
    expect(changeSince(seenAs(), now({ when: "Jan 04 - Jan 12", code: "778951 10a", firstSeenAt: T2 }))).toMatchObject({ kind: "dates" });
  });

  it("names nothing for a change of title or pay, which are not part of how it stood", () => {
    // Title, pay, stay and who are not in `seen`, so an Opening that differs only there stands the same.
    expect(changeSince(seenAs(), now())).toBeNull();
  });

  it("has nothing to compare with when seen is null or cannot be read", () => {
    expect(changeSince(null, now())).toBeNull();
    expect(changeSince("not json", now())).toBeNull();
    expect(changeSince(JSON.stringify([true, "a"]), now())).toBeNull();
    expect(changeSince(JSON.stringify([1, "a", "b", T1]), now())).toBeNull();
    expect(changeSince("{}", now())).toBeNull();
  });
});
