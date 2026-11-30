import { describe, expect, it } from "vitest";
import type { ClinicItem, KeptList, KeptOpening, Opening } from "../shared/api";
import { withKept, withMark, withOffList, withPush, withSeen, withoutKept } from "./changes";

const opening = (id: string): Opening => ({ id, title: `Study ${id}`, pay: null, when: null, stay: null, who: null, code: null, url: "https://x.test", firstSeen: "2026-11-01", firstSeenAt: "2026-11-01T10:00:00Z", mark: null, canMarkStudy: true, kept: false });
const clinic = (id: string, openings: Opening[], more: Partial<ClinicItem> = {}): ClinicItem => ({ id, name: "Fortrea", place: "Madison, WI", url: null, miles: 1, read: true, lastReadAt: null, refused: false, pushNew: true, offList: false, openings, ...more });
const clinics = () => [clinic("a", [opening("a1"), opening("a2")]), clinic("b", [opening("b1")], { pushNew: false })];
const frozen = <T>(v: T): T => JSON.parse(JSON.stringify(v));

describe("what a change does to the cached Clinics", () => {
  it("keeps and un-keeps one Opening and leaves the rest", () => {
    const before = frozen(clinics());
    const after = withKept(before, "a2", true)!;
    expect(after.flatMap((c) => c.openings).filter((o) => o.kept).map((o) => o.id)).toEqual(["a2"]);
    expect(withKept(after, "a2", false)!.flatMap((c) => c.openings).some((o) => o.kept)).toBe(false);
    expect(before).toEqual(clinics());
    expect(after).not.toBe(before);
  });

  it("sets and clears a mark", () => {
    const before = frozen(clinics());
    const aside = withMark(before, "b1", "not_for_me")!;
    expect(aside[1]!.openings[0]!.mark).toBe("not_for_me");
    expect(withMark(aside, "b1", null)![1]!.openings[0]!.mark).toBeNull();
    expect(before).toEqual(clinics());
  });

  it("turns a Push on and off at one Clinic", () => {
    const before = frozen(clinics());
    const after = withPush(before, "b", true)!;
    expect(after.map((c) => c.pushNew)).toEqual([true, true]);
    expect(before).toEqual(clinics());
  });

  it("turns the Push off with taking a Clinic off the list, and leaves it off when it comes back", () => {
    const before = frozen(clinics());
    const off = withOffList(before, "a", true)!;
    expect(off[0]).toMatchObject({ offList: true, pushNew: false });
    expect(withOffList(off, "a", false)![0]).toMatchObject({ offList: false, pushNew: false });
    expect(before).toEqual(clinics());
  });

  it("shows three quick taps one after the other, at once, with the last one standing", () => {
    // Each tap writes through when it is made, whatever the connection is doing: keep, stop, keep.
    const first = withKept(frozen(clinics()), "a1", true);
    const second = withKept(first, "a1", false);
    const third = withKept(second, "a1", true);
    expect(first![0]!.openings[0]!.kept).toBe(true);
    expect(second![0]!.openings[0]!.kept).toBe(false);
    expect(third![0]!.openings[0]!.kept).toBe(true);
  });

  it("copes with nothing cached yet, and with an id that is not there", () => {
    expect(withKept(null, "a1", true)).toBeNull();
    expect(withMark(null, "a1", "not_this_time")).toBeNull();
    expect(withPush(null, "a", true)).toBeNull();
    expect(withOffList(null, "a", true)).toBeNull();
    expect(withKept(clinics(), "nope", true)).toEqual(clinics());
  });
});

describe("what a change does to the cached Kept list", () => {
  const kept = (id: string, change: KeptOpening["change"] = null): KeptOpening => ({ ...opening(id), kept: true, goneAt: null, change, clinic: { id: "a", name: "Fortrea", place: "Madison, WI", url: null, miles: 1 } });
  const list = (): KeptList => ({ openings: [kept("a1", { kind: "back" }), kept("a2"), kept("b1", { kind: "code", now: null, back: false })], changed: 2, offList: 1 });

  it("takes an Opening out and counts the changed rows again", () => {
    const before = frozen(list());
    const after = withoutKept(before, "a1")!;
    expect(after.openings.map((o) => o.id)).toEqual(["a2", "b1"]);
    expect(after).toMatchObject({ changed: 1, offList: 1 });
    expect(before).toEqual(list());
  });

  it("clears one row's change once it has been seen", () => {
    const before = frozen(list());
    const after = withSeen(before, "b1")!;
    expect(after.openings.map((o) => o.change)).toEqual([{ kind: "back" }, null, null]);
    expect(after.changed).toBe(1);
    expect(before).toEqual(list());
  });

  it("copes with nothing cached yet", () => {
    expect(withoutKept(null, "a1")).toBeNull();
    expect(withSeen(null, "a1")).toBeNull();
  });
});
