import { describe, expect, it } from "vitest";
import { distanceChosen, distanceLimit } from "./limits";
import { parseWalk } from "./walk";

describe("distanceChosen", () => {
  it("reads 'any' as no limit and a listed number as that many miles", () => {
    expect(distanceChosen("any")).toBeNull();
    expect(distanceChosen("25")).toBe(25);
  });
  it("reads nothing, or something it does not know, as not chosen", () => {
    expect(distanceChosen(null)).toBeUndefined();
    expect(distanceChosen("")).toBeUndefined();
    expect(distanceChosen("30")).toBeUndefined();
    expect(distanceChosen("far")).toBeUndefined();
  });
});

describe("distanceLimit", () => {
  it("keeps what the Member chose, even with no ZIP code", () => {
    expect(distanceLimit(25, true, 100)).toBe(25);
    expect(distanceLimit(null, true, 100)).toBeNull();
    expect(distanceLimit(25, false, null)).toBe(25);
  });
  it("starts at the Profile's miles, or 50 when it has a ZIP code and no miles", () => {
    expect(distanceLimit(undefined, true, 100)).toBe(100);
    expect(distanceLimit(undefined, true, null)).toBe(50);
  });
  it("has no limit with no ZIP code", () => {
    expect(distanceLimit(undefined, false, 100)).toBeNull();
    expect(distanceLimit(undefined, false, null)).toBeNull();
  });
});

describe("parseWalk", () => {
  it("reads a walk as it was saved", () => {
    expect(parseWalk('{"from":"/?far=1","label":"Openings","refs":["a","b"]}')).toEqual({ from: "/?far=1", label: "Openings", refs: ["a", "b"] });
  });
  it("reads nothing that is not a walk", () => {
    expect(parseWalk(null)).toBeNull();
    expect(parseWalk("not json")).toBeNull();
    expect(parseWalk("null")).toBeNull();
    expect(parseWalk('{"from":"/","label":"Openings"}')).toBeNull();
    expect(parseWalk('{"from":"/","label":"Openings","refs":[1]}')).toBeNull();
    expect(parseWalk('{"from":1,"label":"Openings","refs":[]}')).toBeNull();
  });
});
