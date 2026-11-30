import { describe, expect, it } from "vitest";
import { ApiError } from "./api";
import { beginRefresh, canStartRefresh, settleRefresh, toApiError, type Entry } from "./cache";

describe("toApiError", () => {
  it("keeps an ApiError as it is", () => {
    const e = new ApiError("nope", 404);
    expect(toApiError(e)).toBe(e);
  });
  it("makes a reply that is not JSON a 401", () => {
    expect(toApiError(new SyntaxError("Unexpected token <")).status).toBe(401);
  });
  it("makes a failed fetch status 0", () => {
    expect(toApiError(new TypeError("Failed to fetch")).status).toBe(0);
  });
  it("makes anything else status 0", () => {
    expect(toApiError(new Error("boom")).status).toBe(0);
    expect(toApiError("odd").status).toBe(0);
  });
});

describe("one refresh in flight", () => {
  const p1 = Promise.resolve();
  const p2 = Promise.resolve();
  it("starts when there is no entry or nothing in flight", () => {
    expect(canStartRefresh(undefined)).toBe(true);
    expect(canStartRefresh({ data: 1, error: null, at: 1, promise: null })).toBe(true);
  });
  it("does not start a second", () => {
    expect(canStartRefresh(beginRefresh(undefined, p1))).toBe(false);
  });
  it("keeps stale data and clears the old error when a refresh begins", () => {
    const old: Entry = { data: [1], error: new ApiError("x", 500), at: 5, promise: null };
    expect(beginRefresh(old, p1)).toEqual({ data: [1], error: null, at: 5, promise: p1 });
  });
  it("stores a success and frees the slot", () => {
    const e = settleRefresh(beginRefresh(undefined, p1), p1, { data: "ok", at: 9 });
    expect(e).toEqual({ data: "ok", error: null, at: 9, promise: null });
  });
  it("keeps data beside a failure", () => {
    const err = new ApiError("down", 0);
    const e = settleRefresh(beginRefresh({ data: "old", error: null, at: 1, promise: null }, p1), p1, { error: err });
    expect(e).toEqual({ data: "old", error: err, at: 1, promise: null });
  });
  it("ignores an answer for a refresh that was replaced or dropped", () => {
    const written: Entry = { data: "new", error: null, at: 3, promise: null };
    expect(settleRefresh(written, p1, { data: "stale", at: 4 })).toBe(written);
    const other = beginRefresh(undefined, p2);
    expect(settleRefresh(other, p1, { data: "stale", at: 4 })).toBe(other);
    expect(settleRefresh(undefined, p1, { data: "stale", at: 4 })).toBeUndefined();
  });
});
