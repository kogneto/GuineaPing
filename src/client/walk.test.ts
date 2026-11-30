import { describe, expect, it } from "vitest";
import { nextAfter, parseWalk, withRefAt, withoutRefs } from "./walk";

const walk = { from: "/", label: "Openings", refs: ["a", "b", "c", "d"] };

describe("parseWalk", () => {
  it("keeps whether the list had rows not yet shown", () => {
    expect(parseWalk(JSON.stringify({ ...walk, more: true }))).toEqual({ ...walk, more: true });
    expect(parseWalk(JSON.stringify(walk))).toEqual(walk);
  });
  it("is not a walk when it is not one", () => {
    expect(parseWalk(null)).toBeNull();
    expect(parseWalk("{")).toBeNull();
    expect(parseWalk(JSON.stringify({ from: "/", label: "x", refs: [1] }))).toBeNull();
  });
});

describe("withoutRefs", () => {
  it("takes the refs out and keeps the rest in order", () => {
    expect(withoutRefs(walk, ["b", "d", "zz"]).refs).toEqual(["a", "c"]);
  });
});

describe("withRefAt", () => {
  it("puts a ref back at its old place", () => {
    expect(withRefAt(withoutRefs(walk, ["b"]), "b", 1).refs).toEqual(walk.refs);
  });
  it("puts it at the end when the walk has got shorter than its old place", () => {
    expect(withRefAt({ ...walk, refs: ["a"] }, "z", 5).refs).toEqual(["a", "z"]);
  });
  it("leaves a walk that already has it alone", () => {
    expect(withRefAt(walk, "c", 0)).toBe(walk);
  });
});

describe("nextAfter", () => {
  it("is the first ref after this one's place that was not dropped too", () => {
    expect(nextAfter(walk.refs, 1, ["b", "c"])).toBe("d");
    expect(nextAfter(walk.refs, 1, ["b"])).toBe("c");
  });
  it("is nothing when none is left after it", () => {
    expect(nextAfter(walk.refs, 1, ["b", "c", "d"])).toBeUndefined();
    expect(nextAfter(walk.refs, 3, ["d"])).toBeUndefined();
  });
});
