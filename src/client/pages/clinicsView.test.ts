import { describe, expect, it } from "vitest";
import type { ClinicItem, Opening } from "../../shared/api";
import { goneSays, groupClinics, neighbourOf, phoneLine, rowEnd, rowSays, stateSays, statusSays } from "./clinicsView";

const opening = (mark: Opening["mark"] = null) => ({ mark }) as Opening;
const clinic = (over: Partial<ClinicItem> = {}): ClinicItem => ({ id: "a", name: "A", place: "B", url: "https://x", miles: 1, read: true, lastReadAt: "2026-11-30T10:00:00Z", refused: false, pushNew: false, offList: false, openings: [], ...over });

describe("statusSays", () => {
  it("counts the Clinics on the list, those with a listed Opening, and the Pushes on", () => {
    const clinics = [
      clinic({ openings: [opening()], pushNew: true }),
      clinic({ openings: [opening("not_for_me"), opening("not_this_time")] }),
      clinic({ openings: [opening(), opening()], pushNew: true }),
      clinic({ offList: true, openings: [opening()], pushNew: true }),
    ];
    expect(statusSays(clinics)).toBe("3 Clinics · 2 with Openings · Push on at 2");
  });
  it("says so when no Push is on, and a single Clinic in the singular", () => {
    expect(statusSays([clinic()])).toBe("1 Clinic · 0 with Openings · No Push on");
  });
});

describe("rowEnd", () => {
  it("gives a read Clinic a switch, and a refused one only while its Push is on", () => {
    expect(rowEnd(clinic())).toBe("switch");
    expect(rowEnd(clinic({ refused: true }))).toBe("list");
    expect(rowEnd(clinic({ refused: true, pushNew: true }))).toBe("switch");
    expect(rowEnd(clinic({ refused: true, url: null }))).toBe("none");
  });
  it("gives a Clinic that is not read its link, or nothing", () => {
    expect(rowEnd(clinic({ read: false }))).toBe("list");
    expect(rowEnd(clinic({ read: false, url: null }))).toBe("none");
  });
});

describe("rowSays", () => {
  it("counts listed Openings and new ones", () => {
    expect(rowSays(clinic({ openings: [opening(), opening(), opening("not_for_me")] }), "1 mile", 1)).toBe("1 mile · 2 Openings · 1 new");
    expect(rowSays(clinic({ openings: [opening()] }), null, 0)).toBe("1 Opening");
    expect(rowSays(clinic(), "5 miles", 0)).toBe("5 miles · No Openings");
  });
  it("says what is true of a Clinic that is not read, not yet read, or refused", () => {
    expect(rowSays(clinic({ lastReadAt: null }), "1 mile", 0)).toBe("1 mile · not read yet");
    expect(rowSays(clinic({ refused: true }), "1 mile", 0)).toBe("1 mile · its site stopped GuineaPing reading");
    expect(rowSays(clinic({ read: false }), "225 miles", 0)).toBe("225 miles · you read this one yourself");
    expect(rowSays(clinic({ read: false, url: null }), "225 miles", 0)).toBe("225 miles · no link yet");
  });
});

describe("stateSays", () => {
  const ago = () => "12 minutes ago";
  it("says each state in full words", () => {
    expect(stateSays(clinic(), ago)).toBe("Read 12 minutes ago.");
    expect(stateSays(clinic({ lastReadAt: null }), ago)).toBe("Not read yet.");
    expect(stateSays(clinic({ refused: true }), ago)).toBe("This Clinic's site asked GuineaPing to stop reading, so it did.");
    expect(stateSays(clinic({ read: false }), ago)).toBe("GuineaPing doesn't read this Clinic's list. Open it yourself.");
  });
});

describe("groupClinics", () => {
  it("splits read from not read and keeps the order", () => {
    const g = groupClinics([clinic({ id: "a" }), clinic({ id: "b", read: false }), clinic({ id: "c" })]);
    expect(g.read.map((x) => x.id)).toEqual(["a", "c"]);
    expect(g.yourself.map((x) => x.id)).toEqual(["b"]);
  });
});

describe("phoneLine", () => {
  it("says nothing when no Push is on or the phone is allowed", () => {
    expect(phoneLine(false, "ok", "default")).toBeNull();
    expect(phoneLine(true, "ok", "granted")).toBeNull();
  });
  it("says what the browser itself says", () => {
    expect(phoneLine(true, "ok", "denied")).toBe("This device blocks Pushes. See Pushes ›");
    expect(phoneLine(true, "ok", "default")).toBe("Turn on Pushes for this device ›");
    expect(phoneLine(true, "needs-home-screen", "default")).toBe("Add GuineaPing to your Home Screen to get Pushes ›");
    expect(phoneLine(true, "unsupported", null)).toBe("This browser can't get Pushes.");
  });
});

describe("neighbourOf", () => {
  it("is the next one, else the previous, else nothing", () => {
    expect(neighbourOf(["a", "b", "c"], "b")).toBe("c");
    expect(neighbourOf(["a", "b", "c"], "c")).toBe("b");
    expect(neighbourOf(["a"], "a")).toBeNull();
    expect(neighbourOf(["a"], "z")).toBeNull();
  });
});

describe("goneSays", () => {
  it("names the day, with the year only when it is not this year", () => {
    expect(goneSays("2026-11-28T12:00:00.000Z", "2026-11-30")).toBe("Gone from the Clinic's list on November 28.");
    expect(goneSays("2025-11-28T12:00:00.000Z", "2026-11-30")).toBe("Gone from the Clinic's list on November 28, 2025.");
  });
});
