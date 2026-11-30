import { describe, expect, it } from "vitest";
import type { AlertItem, AlertListItem, Trial } from "../../shared/api";
import { factsSays, foundBySays, markAfter, markFailedSays, markSays, nearestSays, noteChanged, noteSavedSays, sentSays, undoneSays, updateSays, withAlertChange } from "./alertSays";

const trial = (over: Partial<Trial> = {}): Trial => ({
  nctId: "NCT07990001",
  title: "A study",
  summary: "",
  firstPosted: "2026-11-20",
  status: "RECRUITING",
  phases: ["PHASE1"],
  kinds: ["DRUG"],
  conditions: [],
  sponsor: "",
  minimumAge: "18 Years",
  maximumAge: "55 Years",
  locations: [],
  url: "https://example.org",
  ...over,
});

describe("nearestSays", () => {
  it("names the nearest site, its miles and one other site", () => {
    expect(nearestSays({ nearest: { place: "Madison, Wisconsin", miles: 3 }, locations: ["Madison, Wisconsin, United States", "Dallas, Texas, United States"] })).toBe("Nearest site: Madison, Wisconsin, 3 miles. Also Dallas, Texas.");
  });
  it("names two more and counts the rest", () => {
    const locations = ["Madison, Wisconsin, United States", "A, B, United States", "C, D, United States", "E, F, United States", "G, H, United States", "I, J, United States", "K, L, United States"];
    expect(nearestSays({ nearest: { place: "Madison, Wisconsin", miles: 1 }, locations })).toBe("Nearest site: Madison, Wisconsin, 1 mile. Also A, B; C, D and 4 more.");
  });
  it("says nothing more when the nearest is the only site, and 'under 1 mile' for less than one", () => {
    expect(nearestSays({ nearest: { place: "Madison, Wisconsin", miles: 0 }, locations: ["Madison, Wisconsin, United States"] })).toBe("Nearest site: Madison, Wisconsin, under 1 mile.");
  });
  it("names every site when the nearest is not among them", () => {
    expect(nearestSays({ nearest: { place: "Lincoln, Nebraska", miles: 412 }, locations: ["Omaha, Nebraska, United States"] })).toBe("Nearest site: Lincoln, Nebraska, 412 miles. Also Omaha, Nebraska.");
  });
  it("lists the sites when there is no nearest, and keeps a site outside the United States whole", () => {
    expect(nearestSays({ nearest: null, locations: ["Dallas, Texas, United States", "Toronto, Ontario, Canada"] })).toBe("Sites: Dallas, Texas; Toronto, Ontario, Canada.");
    expect(nearestSays({ locations: ["a", "b", "c", "d"] })).toBe("Sites: a; b; c and 1 more.");
    expect(nearestSays({ locations: [] })).toBeNull();
  });
});

describe("foundBySays", () => {
  const t = { firstPosted: "2026-11-20", nctId: "NCT07990001" };
  it("one Watch", () => expect(foundBySays({ watchNames: ["Drug studies near me"], sentBy: null }, t)).toBe("Found by the Watch “Drug studies near me” · first posted November 20, 2026 · NCT07990001"));
  it("several Watches", () => {
    expect(foundBySays({ watchNames: ["A", "B"], sentBy: null }, t)).toContain("Found by the Watches “A” and “B” ·");
    expect(foundBySays({ watchNames: ["A", "B", "C"], sentBy: null }, t)).toContain("Watches “A”, “B” and “C” ·");
  });
  it("sent by a Member", () => {
    expect(foundBySays({ watchNames: [], sentBy: "pat@example.com" }, t)).toBe("Sent by pat@example.com · first posted November 20, 2026 · NCT07990001");
  });
  it("both, and neither (which starts with a capital)", () => {
    expect(foundBySays({ watchNames: ["A"], sentBy: "pat@example.com" }, t)).toBe("Found by the Watch “A” · Sent by pat@example.com · first posted November 20, 2026 · NCT07990001");
    expect(foundBySays({ watchNames: [], sentBy: null }, t)).toBe("First posted November 20, 2026 · NCT07990001");
  });
  it("a date that is not a day is shown as the listing gives it", () => expect(foundBySays({ watchNames: [], sentBy: null }, { firstPosted: "2026-11", nctId: "NCT1" })).toBe("First posted 2026-11 · NCT1"));
});

describe("factsSays", () => {
  it("gives the phase in full", () => {
    const s = factsSays(trial({ eligibility: { sex: "ALL", healthyVolunteers: true, criteria: "" } }));
    expect(s).toMatch(/^Recruiting now · Phase 1 \(.+\) · Tests a drug · Ages 18–55 · Healthy volunteers welcome$/);
  });
  it("leaves out what the listing does not say", () => expect(factsSays(trial({ phases: [], kinds: [], minimumAge: "", maximumAge: "" }))).toBe("Recruiting now"));
});

describe("Toast words", () => {
  it("marks", () => {
    expect(markSays("interested", true, null)).toBe("Marked Interested.");
    expect(markSays("interested", false, "interested")).toBe("No longer Interested.");
    expect(markSays("not_for_me", true, null)).toBe("Marked Not for me. This Trial gets no more Updates.");
    expect(markSays("not_for_me", false, "not_for_me")).toBe("No longer Not for me. Updates are on again.");
  });
  it("Interested pressed while Not for me says Updates are on again", () => expect(markSays("interested", true, "not_for_me")).toBe("Marked Interested. Updates are on again."));
  it("undo, notes, sending, failure", () => {
    expect(undoneSays(null)).toBe("No longer Not for me. Updates are on again.");
    expect(undoneSays("interested")).toBe("Back to Interested. Updates are on again.");
    expect(noteChanged("   ", "")).toBe(false);
    expect(noteChanged("hello ", "hello")).toBe(false);
    expect(noteChanged("hello", "")).toBe(true);
    expect(noteSavedSays("hello")).toBe("Note saved.");
    expect(noteSavedSays("   ")).toBe("Note removed.");
    expect(sentSays(" a@b.org ")).toBe("Sent to a@b.org.");
    expect(markFailedSays("not_for_me", true, "You seem to be offline.")).toBe("Couldn't mark this Not for me. You seem to be offline.");
    expect(markFailedSays("interested", false, "No such Alert.")).toBe("Couldn't take off Interested. No such Alert.");
  });
  it("the Update line", () => expect(updateSays({ changes: ["Now recruiting", "New site"] }, "2 days ago")).toBe("Updated 2 days ago: Now recruiting · New site"));
});

describe("markAfter", () => {
  it("pressing the mark it has takes it off; another replaces it", () => {
    expect(markAfter(null, "interested")).toBe("interested");
    expect(markAfter("interested", "interested")).toBeNull();
    expect(markAfter("interested", "not_for_me")).toBe("not_for_me");
  });
});

describe("withAlertChange", () => {
  const row = (id: string): AlertListItem => ({ kind: "alert", id, trial: trial(), watchNames: [], createdAt: "2026-11-20T00:00:00Z", read: false, mark: null, note: "", sentBy: null, update: null, viaPrivateWatch: false });
  const note: AlertListItem = { kind: "note", id: "n1", message: "m", createdAt: "x", read: false };
  it("changes the one Alert and leaves the rest", () => {
    const list = [row("a"), note, row("b")];
    const out = withAlertChange(list, { id: "b", mark: "interested", note: "hi", read: true })!;
    expect(out[0]).toBe(list[0]);
    expect(out[1]).toBe(note);
    expect(out[2]).toMatchObject({ id: "b", mark: "interested", note: "hi", read: true });
    expect((out[2] as AlertItem).trial).toBe((list[2] as AlertItem).trial);
  });
  it("leaves null alone", () => expect(withAlertChange(null, { id: "a", mark: null, note: "", read: true })).toBeNull());
});
