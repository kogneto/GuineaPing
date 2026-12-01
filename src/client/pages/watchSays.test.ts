import { describe, expect, it } from "vitest";
import type { Trial, Watch } from "../../shared/api";
import { ALERTS_ON, alertsOn, canSortNearest, failingSays, followFailedSays, followingOne, followSays, inOrder, capSays, moreSays, postedSays, shownCount, sitesSay, tagsOf, withFollowing, withWatch } from "./watchSays";

const watch = (id: string, over: Partial<Watch> = {}): Watch => ({
  id,
  name: `Watch ${id}`,
  criteria: { conditions: [], terms: [], phases: [], statuses: [], kinds: [], near: null, age: null, sex: null, healthy: true, clinics: [] },
  private: false,
  isOwner: false,
  following: false,
  failing: false,
  knows: null,
  ...over,
});
const trial = (nctId: string, miles?: number, firstPosted = "2026-11-20"): Trial =>
  ({ nctId, title: nctId, firstPosted, nearest: miles === undefined ? null : { place: "Boston, Massachusetts", miles } }) as unknown as Trial;

describe("what a Watch alerts on", () => {
  it("says one sentence for each of the three cases, word for word", () => {
    expect(alertsOn("all")).toBe("This Watch alerts on any trial that starts to match from now on, including one posted long ago that changes, such as adding a site or reopening.");
    expect(alertsOn("recent")).toBe("This Watch matches more than 1,000 trials, so it alerts only on newly posted ones. An older trial that changes and starts to match is missed; narrow the Watch to catch those.");
    expect(alertsOn(null)).toBe("It alerts on newly posted trials. At the next hourly Check GuineaPing works out whether it can also catch older trials that change.");
    expect(alertsOn(null)).toBe(ALERTS_ON.unknown);
  });
});

describe("the Toast", () => {
  it("says what happened", () => {
    expect(followSays("Drug studies", true)).toBe("Following Drug studies.");
    expect(followSays("Drug studies", false)).toBe("Stopped following Drug studies.");
  });
  it("says what failed, then why", () => {
    expect(followFailedSays("Drug studies", true, "You seem to be offline.")).toBe("Couldn't follow Drug studies. You seem to be offline.");
    expect(followFailedSays("Drug studies", false, "No such Watch.")).toBe("Couldn't stop following Drug studies. No such Watch.");
  });
});

describe("the failing sentence", () => {
  it("adds the advice for the Owner only", () => {
    expect(failingSays(false)).toBe("GuineaPing hasn't been able to check this Watch for over a day. It keeps trying every hour and will catch up on anything it missed.");
    expect(failingSays(true)).toBe(`${failingSays(false)} If this goes on, try editing its conditions or keywords.`);
  });
});

describe("tags", () => {
  it("come in the order Private, Yours, Not checked lately", () => {
    expect(tagsOf({ private: true, isOwner: true, failing: true })).toEqual(["Private", "Yours", "Not checked lately"]);
    expect(tagsOf({ private: false, isOwner: true, failing: false })).toEqual(["Yours"]);
    expect(tagsOf({ private: false, isOwner: false, failing: false })).toEqual([]);
  });
});

describe("writing a follow through to the cache", () => {
  const list = [watch("a"), watch("b")];
  it("flips one Watch and leaves the list and the others alone", () => {
    const next = withFollowing(list, "b", true)!;
    expect(next.map((w) => w.following)).toEqual([false, true]);
    expect(list[1]!.following).toBe(false);
    expect(next[0]).toBe(list[0]);
  });
  it("replaces a Watch by the server's answer", () => {
    expect(withWatch(list, watch("a", { following: true, knows: "all" }))![0]).toMatchObject({ following: true, knows: "all" });
  });
  it("leaves an unloaded list or Watch unloaded", () => {
    expect(withFollowing(null, "a", true)).toBeNull();
    expect(withWatch(null, watch("a"))).toBeNull();
    expect(followingOne(null, true)).toBeNull();
    expect(followingOne(watch("a"), true)).toMatchObject({ following: true });
  });
});

describe("Recent matches", () => {
  const trials = [trial("NCT1", 30), trial("NCT2"), trial("NCT3", 2)];
  it("offers Nearest first only with a distance and more than one Trial", () => {
    expect(canSortNearest(trials)).toBe(true);
    expect(canSortNearest([trial("NCT1", 3)])).toBe(false);
    expect(canSortNearest([trial("NCT1"), trial("NCT2")])).toBe(false);
  });
  it("keeps the server's order, or puts the nearest first and a Trial with no distance last", () => {
    expect(inOrder(trials, false).map((t) => t.nctId)).toEqual(["NCT1", "NCT2", "NCT3"]);
    expect(inOrder(trials, true).map((t) => t.nctId)).toEqual(["NCT3", "NCT1", "NCT2"]);
    expect(inOrder([trial("NCT1"), trial("NCT2")], true).map((t) => t.nctId)).toEqual(["NCT1", "NCT2"]);
  });
  it("shows 25 at a time, whatever the address says", () => {
    expect(shownCount(null)).toBe(25);
    expect(shownCount("50")).toBe(50);
    expect(shownCount("3")).toBe(25);
    expect(shownCount("abc")).toBe(25);
  });
  it("says how many more", () => {
    expect(moreSays(25, 25)).toBeNull();
    expect(moreSays(60, 25)).toBe("Show 25 more");
    expect(moreSays(30, 25)).toBe("Show 5 more");
  });
  it("says when a Trial was first posted", () => {
    expect(postedSays({ firstPosted: "2026-11-20", nctId: "NCT07990001" })).toBe("First posted November 20, 2026 · NCT07990001");
    expect(postedSays({ firstPosted: "2026-11", nctId: "NCT07990001" })).toBe("First posted 2026-11 · NCT07990001");
  });
  it("says when the list may have been cut at the most the server gives", () => {
    expect(capSays(49)).toBeNull();
    expect(capSays(50)).toBe("These are the 50 newest. There may be more. Narrow the Watch to see fewer.");
  });
});

describe("the sites a Recent match's row adds", () => {
  const near = { place: "Lincoln, Nebraska", miles: 12 };
  it("lists them when the Trial has several", () => {
    expect(sitesSay({ locations: ["Lincoln, Nebraska", "Omaha, Nebraska"], nearest: near })).toBe("Lincoln, Nebraska; Omaha, Nebraska");
    expect(sitesSay({ locations: ["Lincoln, Nebraska", "Omaha, Nebraska"], nearest: null })).toBe("Lincoln, Nebraska; Omaha, Nebraska");
  });
  it("names the only site when the facts could not, for want of a ZIP code to measure from", () => {
    expect(sitesSay({ locations: ["Lincoln, Nebraska"], nearest: null })).toBe("Lincoln, Nebraska");
    expect(sitesSay({ locations: ["Lincoln, Nebraska"] })).toBe("Lincoln, Nebraska");
  });
  it("does not repeat the only site when the facts already name it as the nearest", () => {
    expect(sitesSay({ locations: ["Lincoln, Nebraska"], nearest: near })).toBeNull();
  });
  it("says nothing for a Trial that lists no site", () => {
    expect(sitesSay({ locations: [], nearest: null })).toBeNull();
  });
});
