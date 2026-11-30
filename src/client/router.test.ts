import { describe, expect, it } from "vitest";
import { applyQuery, backIsHistory, canRestoreScroll, documentTitle, entryNumber, isAppState, popReturnSteps, shouldAskToLeave } from "./routerLogic";

describe("isAppState", () => {
  it("accepts what the app writes", () => {
    expect(isAppState({ app: true, n: 0 })).toBe(true);
    expect(isAppState({ app: true, n: 3, scrollY: 120 })).toBe(true);
  });
  it("rejects anything else", () => {
    expect(isAppState(null)).toBe(false);
    expect(isAppState("x")).toBe(false);
    expect(isAppState({})).toBe(false);
    expect(isAppState({ app: true })).toBe(false);
    expect(isAppState({ app: true, n: -1 })).toBe(false);
    expect(isAppState({ app: false, n: 2 })).toBe(false);
  });
  it("counts entries", () => {
    expect(entryNumber({ app: true, n: 4 })).toBe(4);
    expect(entryNumber(null)).toBe(0);
  });
});

describe("applyQuery", () => {
  it("sets, changes and removes keys", () => {
    expect(applyQuery("/openings", "", { sort: "new" })).toBe("/openings?sort=new");
    expect(applyQuery("/openings", "?sort=new&far=1", { sort: "pay" })).toBe("/openings?far=1&sort=pay");
    expect(applyQuery("/openings", "?sort=new", { sort: null })).toBe("/openings");
  });
  it("keeps keys in a stable order", () => {
    expect(applyQuery("/o", "?z=1&a=2", {})).toBe("/o?a=2&z=1");
    expect(applyQuery("/o", "", { b: "1", a: "2" })).toBe("/o?a=2&b=1");
  });
  it("ignores a removal of a key that is not there, and encodes values", () => {
    expect(applyQuery("/o", "", { x: null })).toBe("/o");
    expect(applyQuery("/o", "", { q: "a b&c" })).toBe("/o?q=a+b%26c");
  });
});

describe("canRestoreScroll", () => {
  it("goes at once to the top", () => expect(canRestoreScroll(0, 100, 800, 0)).toBe(true));
  it("waits while the page is too short", () => expect(canRestoreScroll(900, 1000, 800, 100)).toBe(false));
  it("goes when the page is tall enough", () => expect(canRestoreScroll(900, 1700, 800, 100)).toBe(true));
  it("gives up after a second", () => expect(canRestoreScroll(900, 1000, 800, 1000)).toBe(true));
});

describe("documentTitle", () => {
  it("adds the name", () => expect(documentTitle("Openings")).toBe("Openings - GuineaPing"));
  it("is just the name without a title", () => expect(documentTitle(null)).toBe("GuineaPing"));
});

describe("backIsHistory", () => {
  it("goes back when the entry came from the place the control names", () => {
    expect(backIsHistory(2, "/clinics/x", "/clinics/x")).toBe(true);
  });
  it("does not when it came from somewhere else", () => {
    expect(backIsHistory(2, "/you", "/clinics")).toBe(false);
  });
  it("does not on a cold open", () => {
    expect(backIsHistory(0, undefined, "/")).toBe(false);
    expect(backIsHistory(0, "/", "/")).toBe(false);
  });
  it("treats / and /clinics as the same place", () => {
    expect(backIsHistory(1, "/", "/clinics")).toBe(true);
    expect(backIsHistory(1, "/clinics", "/")).toBe(true);
  });
  it("compares paths only", () => {
    expect(backIsHistory(1, "/", "/?far=1&sort=deal")).toBe(true);
    expect(backIsHistory(1, "/you", "/?far=1&sort=deal")).toBe(false);
  });
});

describe("shouldAskToLeave", () => {
  it("never asks without a guard", () => {
    expect(shouldAskToLeave("/watch/1", "/you", false)).toBe(false);
  });
  it("asks when the path changes under a guard", () => {
    expect(shouldAskToLeave("/watch/1", "/you", true)).toBe(true);
  });
  it("does not ask for a change of query on the same path", () => {
    expect(shouldAskToLeave("/watch/1", "/watch/1", true)).toBe(false);
  });
  it("treats / and /clinics as one place", () => {
    expect(shouldAskToLeave("/", "/clinics", true)).toBe(false);
    expect(shouldAskToLeave("/clinics", "/you", true)).toBe(true);
  });
});

describe("popReturnSteps", () => {
  it("goes forward one after a Back", () => expect(popReturnSteps(3, 2)).toBe(1));
  it("goes back one after a Forward", () => expect(popReturnSteps(2, 3)).toBe(-1));
  it("covers a jump of several entries", () => expect(popReturnSteps(5, 2)).toBe(3));
  it("is 0 when there is no difference", () => expect(popReturnSteps(2, 2)).toBe(0));
});
