import { describe, expect, it } from "vitest";
import { byDistance, DISTANCE_CHOICES, ORDER_LABELS, ORDERS, openingRef, ordered, orderFrom, orderSays, stayNights, type Rankable } from "./deal";

describe("nights of stay", () => {
  const reads: [string | null, number | null][] = [
    // From the Clinics' own wording (mock/CONTENT.md).
    ["1 stay of 4 to 8 nights & 12 to 16 outpatient visits", 4],
    ["1 stay of 20 nights & 1 follow-up visit", 20],
    ["Overnight", 1],
    ["This study requires 12 outpatient visits (includes screening) plus 2 separate 8-night stays at our Phase 1 unit in Cincinnati, OH.", 16],
    ["This study includes 18 outpatient visits (includes screening) plus 4 separate 3-night stays at our Phase 1 unit in Cincinnati , OH.", 12],
    ["This study requires 6 outpatient visits, (includes screening) plus 1, 2-night stay at our Phase 1 unit in Cincinnati , OH.", 2],
    ["This study requires four outpatient visits (includes screening) plus one separate 6-night stay at our Phase 1 unit in Cincinnati, OH.", 6],
    ["1 Screening visit, 1 Stay of 7 nights, 4 Outpatient visits", 7],
    ["1 Screening visit, 1 in-house stay of 8 Days / 7 Nights and 7 follow-up visits", 7],
    ["7 stays totaling 58 nights & 25-27 out-patient visits", 58],
    ["1 screening visit, 1 in-house stay of 4 days/3 nights, 1 in-house stay of 3 days/2 nights, 2 follow-up phone calls, 25 in-person follow-up visits", 5],
    ["2 screening visits, 1 in-house stay of 16-days/15-nights, and 13 outpatient visits", 15],
    ["Part 1: This study will include 1 inpatient stay of 5 days/4 nights, and 15 follow-up visits", 4],
    ["This study will include an inpatient period of 18 days/17 nights with a phone call on Day 28", 17],
    ["15 OVERNIGHTS AND 4 OUTPATIENT VISITS- 4 OUTPATIENT VISITS- 1 PHONE CALL", 15],
    ["Screening visit, 7-Night Stay", 7],
    ["The study includes 1 overnight stay (5 nights) and 1 return visit.", 5],
    // Other shapes of the same kind of wording.
    ["3 overnight stays", 3],
    ["1 overnight stay", 1],
    ["2 stays of 3 nights", 6],
    ["a stay totaling 9 nights", 9],
    // Not nights: visits, days, months, and what it cannot read. A doubt is null, never a guess and never 0.
    ["5 return visits", null],
    ["1 pre-screening visit", null],
    ["This study will include a 5 Day inpatient stay with 19 outpatient visits", null],
    ["Up to 10 months", null],
    ["Up to 7 weeks", null],
    ["Up to 88 days", null],
    ["3 days", null],
    ["1 screening visit up to 3 in-house stays of up-to 6 Days / 5 nights and 2 follow-ups visit and 11 phone calls", null],
    ["8-night stays at our unit", null],
    ["overnight stays", null],
    ["0 nights", null],
    ["", null],
    ["   ", null],
    ["—", null],
    [null, null],
  ];
  it.each(reads)("reads %j as %j", (words, nights) => {
    expect(stayNights(words)).toBe(nights);
  });
});

describe("a short name for an Opening", () => {
  it("is 11 characters of 0-9 and a-z", () => {
    for (const id of ["a", "", "fortrea:/en-us/clinical-research/781236-clinical-research-study", "fortrea:/clinical-trials/782640-1", "celerion:CA48121-6"]) {
      expect(openingRef(id)).toMatch(/^[0-9a-z]{11}$/);
    }
  });
  it("is the same every time", () => {
    expect(openingRef("fortrea:a")).toBe(openingRef("fortrea:a"));
    expect(openingRef("fortrea:/clinical-trials/782640-1")).toBe(openingRef("fortrea:/clinical-trials/782640-1"));
  });
  it("differs for ids that differ by one character", () => {
    const ids = ["fortrea:/clinical-trials/782640-1", "fortrea:/clinical-trials/782640-2", "fortrea:/clinical-trials/782641-1", "Fortrea:/clinical-trials/782640-1", "fortrea:/clinical-trials/782640-1 ", "fortrea:a", "fortrea:b"];
    expect(new Set(ids.map(openingRef)).size).toBe(ids.length);
  });
  it("copes with colons and slashes, and every character reads as part of the address", () => {
    const ref = openingRef("fortrea:/clinical-trials/782640-1");
    expect(encodeURIComponent(ref)).toBe(ref);
  });
  it("does not collide over many ids", () => {
    const refs = new Set(Array.from({ length: 5000 }, (_, i) => openingRef(`fortrea:/en-us/study-${i}`)));
    expect(refs.size).toBe(5000);
  });
});

const o = (title: string, over: Partial<Rankable> = {}): Rankable => ({ title, pay: null, stay: null, firstSeenAt: "2026-11-20T10:00:00.000Z", miles: null, ...over });
const titles = (list: Rankable[]) => list.map((x) => x.title);

describe("the orders", () => {
  it("name four orders", () => {
    expect([...ORDERS]).toEqual(["deal", "newest", "pay", "nearest"]);
    expect(ORDER_LABELS).toEqual({ deal: "Best deal", newest: "Newest", pay: "Highest pay", nearest: "Nearest" });
  });

  describe("Best deal", () => {
    it("puts the nearest first, those with no miles after", () => {
      expect(titles(ordered([o("far", { miles: 90 }), o("none"), o("near", { miles: 3 })], "deal"))).toEqual(["near", "far", "none"]);
    });
    it("breaks a tie in distance with the shortest stay, those that don't say after", () => {
      const list = [o("unsaid", { miles: 5 }), o("long", { miles: 5, stay: "1 stay of 20 nights" }), o("short", { miles: 5, stay: "1 stay of 4 nights" })];
      expect(titles(ordered(list, "deal"))).toEqual(["short", "long", "unsaid"]);
    });
    it("then the fewest follow-up visits, those that don't say after", () => {
      const list = [
        o("unsaid", { miles: 5 }),
        o("many", { miles: 5, stay: "1 stay of 2 nights & 12 outpatient visits" }),
        o("few", { miles: 5, stay: "1 stay of 2 nights & 3 outpatient visits" }),
      ];
      expect(titles(ordered(list, "deal"))).toEqual(["few", "many", "unsaid"]);
    });
    it("puts an Opening whose stay gives visits but no nights after those that give nights", () => {
      const list = [o("visits", { miles: 1, stay: "5 return visits" }), o("nights", { miles: 1, stay: "1 stay of 9 nights" })];
      expect(titles(ordered(list, "deal"))).toEqual(["nights", "visits"]);
    });
    it("then the highest pay, none last", () => {
      const list = [o("none", { miles: 5 }), o("low", { miles: 5, pay: "$1,000" }), o("high", { miles: 5, pay: "up to $9,000 or $12,000" })];
      expect(titles(ordered(list, "deal"))).toEqual(["high", "low", "none"]);
    });
    it('treats "TBD" as no pay figure', () => {
      expect(titles(ordered([o("tbd", { pay: "TBD" }), o("paid", { pay: "$500" })], "deal"))).toEqual(["paid", "tbd"]);
    });
    it("then the newest, then the title", () => {
      const list = [
        o("b same", { firstSeenAt: "2026-11-29T10:00:00.000Z" }),
        o("old", { firstSeenAt: "2026-11-01T10:00:00.000Z" }),
        o("a same", { firstSeenAt: "2026-11-29T10:00:00.000Z" }),
        o("newest", { firstSeenAt: "2026-11-29T18:00:00.000Z" }),
      ];
      expect(titles(ordered(list, "deal"))).toEqual(["newest", "a same", "b same", "old"]);
    });
    it("drops distance when no Opening has miles", () => {
      const list = [o("long", { stay: "1 stay of 20 nights" }), o("short", { stay: "1 stay of 4 nights" })];
      expect(titles(ordered(list, "deal"))).toEqual(["short", "long"]);
    });
    it("lets nearness win over a better deal farther away", () => {
      const list = [o("far great", { miles: 50, stay: "1 stay of 1 nights", pay: "$9,999" }), o("near plain", { miles: 2 })];
      expect(titles(ordered(list, "deal"))).toEqual(["near plain", "far great"]);
    });
  });

  describe("Newest", () => {
    it("goes by the moment first seen, not the day", () => {
      const list = [o("morning", { firstSeenAt: "2026-11-29T08:00:00.000Z" }), o("evening", { firstSeenAt: "2026-11-29T20:00:00.000Z" }), o("older", { firstSeenAt: "2026-11-28T23:00:00.000Z" })];
      expect(titles(ordered(list, "newest"))).toEqual(["evening", "morning", "older"]);
    });
    it("breaks a tie by title, whatever the pay", () => {
      const list = [o("b", { pay: "$9,000" }), o("a", { pay: "$1" })];
      expect(titles(ordered(list, "newest"))).toEqual(["a", "b"]);
    });
  });

  describe("Highest pay", () => {
    it("puts the highest figure first, those that name none last, then the title", () => {
      const list = [o("z none"), o("mid", { pay: "$2,000" }), o("a none"), o("top", { pay: "$3,000 to $7,500" }), o("tbd", { pay: "TBD" })];
      expect(titles(ordered(list, "pay"))).toEqual(["top", "mid", "a none", "tbd", "z none"]);
    });
  });

  describe("Nearest", () => {
    it("puts the nearest first, those with no miles last", () => {
      expect(titles(ordered([o("none"), o("far", { miles: 40 }), o("near", { miles: 1 })], "nearest"))).toEqual(["near", "far", "none"]);
    });
    it("then goes on as Best deal from the nights", () => {
      const list = [o("pay", { miles: 5, pay: "$9,000", stay: "1 stay of 9 nights" }), o("short", { miles: 5, stay: "1 stay of 2 nights" })];
      expect(titles(ordered(list, "nearest"))).toEqual(["short", "pay"]);
    });
  });

  it("leaves the list given untouched and returns a new one", () => {
    const list = [o("b", { miles: 9 }), o("a", { miles: 1 })];
    const copy = [...list];
    for (const by of ORDERS) {
      const out = ordered(list, by);
      expect(out).not.toBe(list);
      expect(list).toEqual(copy);
      expect(list[0]).toBe(copy[0]);
    }
  });

  it("keeps the extra fields the caller's Openings carry", () => {
    const out = ordered([{ ...o("a"), id: "x" }], "deal");
    expect(out[0]!.id).toBe("x");
  });

  it("copes with an empty list", () => {
    expect(ordered([], "deal")).toEqual([]);
  });
});

describe("by distance", () => {
  const list = [o("a", { miles: 5 }), o("b", { miles: 100 }), o("c", { miles: 101 }), o("none"), o("d", { miles: 400 })];
  it("splits at the limit, counting the limit itself as near, keeping order", () => {
    const { near, far } = byDistance(list, 100);
    expect(titles(near)).toEqual(["a", "b", "none"]);
    expect(titles(far)).toEqual(["c", "d"]);
  });
  it("counts an Opening with no miles as near, however small the limit", () => {
    expect(titles(byDistance(list, 10).near)).toEqual(["a", "none"]);
  });
  it("takes everything as near with no limit", () => {
    const { near, far } = byDistance(list, null);
    expect(near).toHaveLength(5);
    expect(far).toEqual([]);
  });
  it("offers the distances 10, 25, 50, 100 and 250", () => {
    expect([...DISTANCE_CHOICES]).toEqual([10, 25, 50, 100, 250]);
  });
  it("leaves the list given untouched", () => {
    const copy = [...list];
    byDistance(list, 25);
    expect(list).toEqual(copy);
  });
});

describe("an order read back from the phone", () => {
  it("knows the four orders", () => {
    expect(orderFrom("deal")).toBe("deal");
    expect(orderFrom("pay")).toBe("pay");
    expect(orderFrom("newest")).toBe("newest");
    expect(orderFrom("nearest")).toBe("nearest");
  });
  it('reads the old "clinics", nothing and nonsense as Best deal', () => {
    expect(orderFrom("clinics")).toBe("deal");
    expect(orderFrom(null)).toBe("deal");
    expect(orderFrom("")).toBe("deal");
    expect(orderFrom("sideways")).toBe("deal");
    expect(orderFrom("toString")).toBe("deal");
    expect(orderFrom("__proto__")).toBe("deal");
  });
});

describe("what each order says", () => {
  it("says what Best deal does, with and without a ZIP code", () => {
    expect(orderSays("deal", true)).toBe("The nearest Clinic first. At the same distance: the shortest stay, then the fewest follow-up visits, then the highest pay. An Opening that doesn't say comes after those that do.");
    expect(orderSays("deal", false)).toBe("Best deal needs your ZIP code for distance, so it starts with the shortest stay, then the fewest follow-up visits, then the highest pay. An Opening that doesn't say comes after those that do.");
  });
  it("says the rest", () => {
    expect(orderSays("newest", true)).toBe("The Openings GuineaPing saw most recently first.");
    expect(orderSays("newest", false)).toBe("The Openings GuineaPing saw most recently first.");
    expect(orderSays("pay", true)).toBe("The highest pay figure in the Clinic's words first. Openings that name no figure come last.");
    expect(orderSays("pay", false)).toBe("The highest pay figure in the Clinic's words first. Openings that name no figure come last.");
    expect(orderSays("nearest", true)).toBe("The nearest Clinic first, then as Best deal.");
    expect(orderSays("nearest", false)).toBe("Needs your ZIP code.");
  });
  it("uses no em dashes", () => {
    for (const by of ORDERS) for (const zip of [true, false]) expect(orderSays(by, zip)).not.toContain("—");
  });
});
