import { describe, expect, it } from "vitest";
import { ApiError } from "./api";
import { changeSays, clinicRowId, failureReason, markChange, offListChange, openingCardId, setAsideSays, undoing } from "./changes";

const opening = { id: "fortrea:a", title: "Healthy Men, age 18-55 needed" };
const mark = (to: string | null) => ["/api/openings/mark", { id: "fortrea:a", mark: to }];

describe("setting an Opening aside from the page", () => {
  it("sends the mark, and can be undone by putting the Opening back", () => {
    for (const how of ["not_this_time", "not_for_me"] as const) {
      const change = markChange(opening, how);
      expect(change.steps).toEqual([mark(how)]);
      expect(change.undo?.steps).toEqual([mark(null)]);
      expect(change.undo?.restores).toBe(openingCardId("fortrea:a"));
    }
  });

  it("says what was done, and that it can be undone, in words a screen reader reads out", () => {
    expect(markChange(opening, "not_this_time")).toMatchObject({ heard: "Healthy Men, age 18-55 needed: set aside, Not this time. Undo is available.", undo: { says: "Set aside: Not this time." } });
    expect(markChange(opening, "not_for_me")).toMatchObject({ heard: "Healthy Men, age 18-55 needed: set aside, Not for me. Undo is available.", undo: { says: "Set aside: Not for me." } });
  });

  it("offers no undo for putting an Opening back: setting it aside again is one tap", () => {
    const change = markChange(opening, null);
    expect(change.steps).toEqual([mark(null)]);
    expect(change.undo).toBeUndefined();
    expect(change.heard).toBe("Healthy Men, age 18-55 needed: put back.");
    expect(change.lands).toBe(openingCardId("fortrea:a"));
  });

  it("undoes with the requests it was given, and lands on the Opening that comes back", () => {
    const undo = markChange(opening, "not_for_me").undo!;
    expect(undoing(undo)).toEqual({ steps: [mark(null)], heard: "Undone.", lands: openingCardId("fortrea:a") });
  });
});

describe("taking a Clinic off the list from the page", () => {
  const madison = { id: "fortrea-madison", name: "Fortrea", place: "Madison, WI" };
  const off = (to: boolean) => ["/api/clinics/off-list", { id: "fortrea-madison", off: to }];
  const pushOn = ["/api/clinics/push", { id: "fortrea-madison", on: true }];

  it("is undone by putting the Clinic back", () => {
    const change = offListChange({ ...madison, pushNew: false }, true);
    expect(change.steps).toEqual([off(true)]);
    expect(change.undo?.steps).toEqual([off(false)]);
    expect(change.undo).toMatchObject({ says: "Fortrea, Madison, WI taken off your list.", restores: clinicRowId("fortrea-madison") });
    expect(change.heard).toBe("Fortrea, Madison, WI: taken off your list. Undo is available.");
  });

  it("asks for the Push again when it was on, and only after the Clinic is back", () => {
    // Taking a Clinic off turns its Push off for good, and the server refuses a Push at a Clinic that is off the list.
    expect(offListChange({ ...madison, pushNew: true }, true).undo?.steps).toEqual([off(false), pushOn]);
  });

  it("puts a Clinic back from the foot of the page without an undo, and without touching its Push", () => {
    for (const pushNew of [true, false]) {
      const change = offListChange({ ...madison, pushNew }, false);
      expect(change.steps).toEqual([off(false)]);
      expect(change.undo).toBeUndefined();
      expect(change.heard).toBe("Fortrea, Madison, WI: put back on your list.");
      expect(change.lands).toBe(clinicRowId("fortrea-madison"));
    }
  });
});

describe("saying why a change failed", () => {
  it("says the session may have ended, or that the Member is offline", () => {
    expect(failureReason(new ApiError("Request failed (401)", 401))).toBe("Your session may have ended. Reload to sign in again.");
    expect(failureReason(new SyntaxError("Unexpected token <"))).toBe("Your session may have ended. Reload to sign in again.");
    expect(failureReason(new TypeError("Failed to fetch"))).toBe("You seem to be offline.");
  });

  it("gives the server's own words as a sentence", () => {
    expect(failureReason(new ApiError("Put it back before you keep it", 400))).toBe("Put it back before you keep it.");
    expect(failureReason(new ApiError("No such Opening.", 404))).toBe("No such Opening.");
  });
});

describe("saying an Opening was set aside", () => {
  it("says which way, and what not for me covers", () => {
    expect(setAsideSays("Study a", "not_this_time")).toBe("Set aside, not this time: Study a.");
    expect(setAsideSays("Study a", "not_for_me")).toBe("Set aside, not for me: Study a. Every group of this study at this Clinic is set aside.");
  });
});

describe("saying what changed in a kept Opening", () => {
  const today = "2026-11-30";

  it("says the day an Opening went, without the year in this one", () => {
    expect(changeSays({ kind: "gone", goneAt: "2026-11-28T12:00:00.000Z" }, today)).toBe("Gone from the Clinic's list on November 28.");
    expect(changeSays({ kind: "gone", goneAt: "2025-12-02T12:00:00.000Z" }, today)).toBe("Gone from the Clinic's list on December 2, 2025.");
  });

  it("says the day by the Member's own day, not UTC's", () => {
    const zone = process.env.TZ;
    try {
      process.env.TZ = "America/Los_Angeles";
      expect(changeSays({ kind: "gone", goneAt: "2026-11-28T03:30:00.000Z" }, today)).toBe("Gone from the Clinic's list on November 27.");
      process.env.TZ = "Asia/Tokyo";
      expect(changeSays({ kind: "gone", goneAt: "2026-11-28T20:30:00.000Z" }, today)).toBe("Gone from the Clinic's list on November 29.");
    } finally {
      if (zone === undefined) delete process.env.TZ;
      else process.env.TZ = zone;
    }
  });

  it("quotes the new dates or code as the Clinic gives them", () => {
    expect(changeSays({ kind: "dates", now: "Dec 05 2026 - Dec 30 2026", back: false }, today)).toBe("Dates changed. Now: Dec 05 2026 - Dec 30 2026");
    expect(changeSays({ kind: "code", now: "782641 1", back: false }, today)).toBe("Study code changed. Now: 782641 1");
  });

  it("says so when the Clinic's list no longer gives dates or a code", () => {
    expect(changeSays({ kind: "dates", now: null, back: false }, today)).toBe("Dates changed. The Clinic's list no longer gives dates.");
    expect(changeSays({ kind: "code", now: null, back: false }, today)).toBe("Study code changed. No study code given now.");
  });

  it("says it is back on the list first, so the Clinic's words come last and are left as they are", () => {
    expect(changeSays({ kind: "dates", now: "Dec 05 2026", back: true }, today)).toBe("Back on the Clinic's list. Dates changed. Now: Dec 05 2026");
    expect(changeSays({ kind: "dates", now: "Starts Dec 5.", back: true }, today)).toBe("Back on the Clinic's list. Dates changed. Now: Starts Dec 5.");
    expect(changeSays({ kind: "code", now: "782641 1", back: true }, today)).toBe("Back on the Clinic's list. Study code changed. Now: 782641 1");
    expect(changeSays({ kind: "code", now: null, back: true }, today)).toBe("Back on the Clinic's list. Study code changed. No study code given now.");
  });

  it("says an Opening is back when that is all that happened", () => {
    expect(changeSays({ kind: "back" }, today)).toBe("Back on the Clinic's list.");
  });
});
