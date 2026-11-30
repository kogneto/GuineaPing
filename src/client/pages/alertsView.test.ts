import { describe, expect, it } from "vitest";
import type { AlertItem, AlertListItem, NoteItem, Trial } from "../../shared/api";
import { rowFactParts, rowFacts } from "../components/rowFacts";
import { unreadCount } from "../unread";
import { LIST_CAP, arrange, listIsCut, canOrderNearest, emptySays, focusAfterNote, inView, markCounts, nothingSays, okName, showFrom, showingSays, sourceSays, updateSays, watchesSay, withNoteRead } from "./alertsView";

const trial = (over: Partial<Trial> = {}): Trial => ({
  nctId: "NCT1",
  title: "T",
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
  url: "",
  ...over,
});
const alert = (id: string, over: Partial<AlertItem> = {}, t: Partial<Trial> = {}): AlertItem => ({
  kind: "alert",
  id,
  trial: trial(t),
  watchNames: ["W"],
  createdAt: "2026-11-29T00:00:00Z",
  read: true,
  mark: null,
  note: "",
  sentBy: null,
  update: null,
  viaPrivateWatch: false,
  ...over,
});
const note = (id: string, read = false): NoteItem => ({ kind: "note", id, message: "By your own dates, the waiting period ended today.", createdAt: "2026-11-29T00:00:00Z", read });

describe("rowFacts", () => {
  it("puts the nearest site and its miles first, then the status and the points, then the short facts and the phase by name", () => {
    expect(rowFacts(trial({ nearest: { place: "Madison, Wisconsin", miles: 3 }, points: 4 }))).toBe("Nearest: Madison, Wisconsin, 3 miles · Recruiting now · 4 points to check · Drug study · Phase 1 · Ages 18–55");
  });
  it("says 1 mile, under 1 mile and 1 point", () => {
    expect(rowFacts(trial({ nearest: { place: "A", miles: 1 }, points: 1 }))).toContain("Nearest: A, 1 mile · ");
    expect(rowFacts(trial({ nearest: { place: "A", miles: 0.4 } }))).toContain("Nearest: A, under 1 mile");
    expect(rowFacts(trial({ points: 1 }))).toContain("Recruiting now · 1 point to check · ");
  });
  it("leaves out what the Trial lacks and never repeats the nearest site", () => {
    expect(rowFactParts(trial({ kinds: undefined, phases: [], minimumAge: "", maximumAge: "", nearest: null, points: 0 }))).toEqual(["Recruiting now"]);
    expect(rowFacts(trial({ nearest: { place: "Madison, Wisconsin", miles: 3 } })).match(/Madison/g)).toHaveLength(1);
    expect(rowFacts(trial())).not.toContain("Nearest");
  });
  it("names combined phases and drops 'No phase' when a kind shows", () => {
    expect(rowFacts(trial({ phases: ["PHASE1", "PHASE2"] }))).toContain("Phase 1/2");
    expect(rowFacts(trial({ phases: ["PHASE1", "PHASE2"] }))).not.toContain("(");
    expect(rowFacts(trial({ phases: ["NA"] }))).not.toContain("No phase");
    expect(rowFacts(trial({ phases: ["NA"], kinds: undefined }))).toContain("No phase");
  });
});

describe("the view", () => {
  const items: AlertListItem[] = [alert("a", { mark: "interested" }), note("n"), alert("b", { mark: "not_for_me" }), alert("c")];
  it("reads show= and ignores anything else", () => {
    expect(showFrom("interested")).toBe("interested");
    expect(showFrom("not_for_me")).toBe("not_for_me");
    expect(showFrom("x")).toBe("all");
    expect(showFrom(null)).toBe("all");
  });
  it("counts marks on Alerts only", () => {
    expect(markCounts(items)).toEqual({ interested: 1, not_for_me: 1 });
  });
  it("shows notes and unmarked-or-Interested Alerts under All, and only the marked ones under a mark", () => {
    expect(inView(items, "all").map((i) => i.id)).toEqual(["a", "n", "c"]);
    expect(inView(items, "interested").map((i) => i.id)).toEqual(["a"]);
    expect(inView(items, "not_for_me").map((i) => i.id)).toEqual(["b"]);
  });
  it("announces the view and its Alerts", () => {
    expect(showingSays("interested", inView(items, "interested"))).toBe("Showing Interested, 1 Alert");
    expect(showingSays("all", inView(items, "all"))).toBe("Showing All, 2 Alerts");
  });
  it("says which view is empty", () => {
    expect(nothingSays("interested")).toBe("Nothing marked Interested.");
    expect(nothingSays("not_for_me")).toBe("Nothing marked Not for me.");
  });
});

describe("Nearest first", () => {
  const near = (id: string, miles: number | null) => alert(id, {}, { nearest: miles === null ? null : { place: "P", miles } });
  it("is offered only with more than one Alert and a measured one", () => {
    expect(canOrderNearest([near("a", 5)])).toBe(false);
    expect(canOrderNearest([near("a", null), near("b", null)])).toBe(false);
    expect(canOrderNearest([near("a", null), near("b", 4)])).toBe(true);
    expect(canOrderNearest([note("n"), near("a", 5)])).toBe(false);
  });
  it("puts notes first, then Alerts nearest first, those with no distance last, ties in the order given", () => {
    const list: AlertListItem[] = [near("a", null), near("b", 9), note("n", true), near("c", 2), near("d", 9), note("m")];
    expect(arrange(list, true).map((i) => i.id)).toEqual(["n", "m", "c", "b", "d", "a"]);
  });
  it("leaves the order alone when off or when there is nothing to order by", () => {
    const list: AlertListItem[] = [near("a", null), note("n"), near("b", 1)];
    expect(arrange(list, false)).toBe(list);
    const none: AlertListItem[] = [near("a", null), note("n"), near("b", null)];
    expect(arrange(none, true)).toBe(none);
  });
});

describe("rows", () => {
  it("names a note's OK from its first words", () => {
    expect(okName("By your own dates, the waiting period ended today.")).toBe("OK, By your own dates, the waiting…");
    expect(okName("Short note")).toBe("OK, Short note");
  });
  it("gives the first Watch and how many more", () => {
    expect(watchesSay([])).toBe("");
    expect(watchesSay(["A"])).toBe("A");
    expect(watchesSay(["A", "B", "C"])).toBe("A +2");
  });
  it("says who sent it before which Watches", () => {
    expect(sourceSays({ sentBy: "a@b.c", watchNames: [] })).toBe("Sent by a@b.c");
    expect(sourceSays({ sentBy: null, watchNames: ["A", "B"] })).toBe("A +1");
  });
  it("joins an Update's changes", () => {
    expect(updateSays({ at: "", changes: ["Now recruiting", "New site near you: Madison (3 mi)"] }, "2 days ago")).toBe("Updated 2 days ago: Now recruiting · New site near you: Madison (3 mi)");
  });
});

describe("answering a note", () => {
  const rows: AlertListItem[] = [alert("a"), note("n1"), note("n2", true), alert("b"), note("n3")];
  it("moves focus to the next row's link or unread OK", () => {
    expect(focusAfterNote(rows, "n1")).toBe("al-link-b");
    expect(focusAfterNote([note("x"), note("y")], "x")).toBe("al-ok-y");
  });
  it("skips read notes, goes back when nothing follows, and gives null when nothing is left", () => {
    expect(focusAfterNote([alert("a"), note("n")], "n")).toBe("al-link-a");
    expect(focusAfterNote([note("n")], "n")).toBeNull();
    expect(focusAfterNote([note("n"), note("r", true)], "n")).toBeNull();
    expect(focusAfterNote(rows, "gone")).toBeNull();
  });
  it("reads the note in the list and leaves the rest", () => {
    const next = withNoteRead(rows, "n1")!;
    expect(next.find((i) => i.id === "n1")!.read).toBe(true);
    expect(next.find((i) => i.id === "n3")!.read).toBe(false);
    expect(withNoteRead(null, "n1")).toBeNull();
  });
  it("counts unread notes and Alerts, but not what is marked Not for me", () => {
    expect(unreadCount([alert("a", { read: false }), note("n"), alert("b", { read: false, mark: "not_for_me" }), alert("c")])).toBe(2);
  });
});

describe("the empty list", () => {
  it("says what the Member follows and when ClinicalTrials.gov was last checked", () => {
    expect(emptySays(2, "12 minutes ago")).toBe("You follow 2 Watches. ClinicalTrials.gov was last checked 12 minutes ago.");
    expect(emptySays(1, null)).toBe("You follow 1 Watch. ClinicalTrials.gov has not been checked yet.");
    expect(emptySays(0, "just now")).toBe("You don't follow a Watch yet. ClinicalTrials.gov was last checked just now.");
    expect(emptySays(null, "just now")).toBe("ClinicalTrials.gov was last checked just now.");
    expect(emptySays(2, undefined)).toBe("You follow 2 Watches.");
  });
});

describe("listIsCut", () => {
  it("is true only when the Alerts or the notes reach the server's limit", () => {
    expect(listIsCut([alert("a1"), note("n1")])).toBe(false);
    expect(listIsCut(Array.from({ length: LIST_CAP }, (_, i) => alert(`a${i}`)))).toBe(true);
    expect(listIsCut(Array.from({ length: LIST_CAP }, (_, i) => note(`n${i}`)))).toBe(true);
  });
});
