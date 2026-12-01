import { describe, expect, it } from "vitest";
import { ANY_DISTANCE_NEEDS_MORE, BAD_AGE, BAD_DISTANCE, BAD_ZIP, NEEDS_NARROWING, newForm } from "../../shared/criteria";
import type { Trial } from "../../shared/api";
import { PREVIEW_CAP, formProblem, matchButton, moreSet, nothingToAsk, overwritten, placeProblem, privateSays, profileHasSomething, replaceAsk } from "./watchEditor";

const typing = { ...newForm(), conditions: "asthma" };

describe("which field a problem belongs to", () => {
  it("places the browser's own messages", () => {
    expect(placeProblem(BAD_ZIP)).toBe("zip");
    expect(placeProblem(BAD_AGE)).toBe("age");
    expect(placeProblem(NEEDS_NARROWING)).toBe("conditions");
  });

  it("places the server's messages that name a field", () => {
    expect(placeProblem("A Watch needs a name")).toBe("name");
    expect(placeProblem("Keep the name under 100 characters")).toBe("name");
    expect(placeProblem("GuineaPing doesn't know the ZIP code 00000. Check it, or try a nearby one.")).toBe("zip");
    expect(placeProblem("Pick one of the distances offered")).toBe("miles");
    expect(placeProblem(BAD_DISTANCE)).toBe("miles");
    expect(placeProblem(ANY_DISTANCE_NEEDS_MORE)).toBe("miles");
    expect(placeProblem("Unknown Clinic nowhere")).toBe("clinics");
    expect(placeProblem("A Watch can name at most 10 Clinics")).toBe("clinics");
  });

  it("leaves a message it cannot place to the action bar", () => {
    expect(placeProblem("Only the Watch's Owner can change it")).toBeNull();
    expect(placeProblem("Couldn't reach ClinicalTrials.gov just now. Please try again in a minute.")).toBeNull();
    expect(placeProblem("Unknown phase PHASE9")).toBeNull();
  });
});

describe("what stops a save", () => {
  it("asks for a name first, in the server's words", () => {
    expect(formProblem("  ", typing)).toEqual({ field: "name", message: "A Watch needs a name" });
    expect(formProblem("", newForm())).toEqual({ field: "name", message: "A Watch needs a name" });
  });

  it("then says what formError says, under its field", () => {
    expect(formProblem("Mine", { ...typing, zip: "123" })).toEqual({ field: "zip", message: BAD_ZIP });
    expect(formProblem("Mine", { ...typing, age: "200" })).toEqual({ field: "age", message: BAD_AGE });
    expect(formProblem("Mine", newForm())).toEqual({ field: "conditions", message: NEEDS_NARROWING });
  });

  it("puts what any distance needs under Within, where the choice was made", () => {
    expect(formProblem("Mine", { ...newForm(), zip: "68508", miles: null })).toEqual({ field: "miles", message: ANY_DISTANCE_NEEDS_MORE });
    expect(formProblem("Mine", { ...typing, zip: "68508", miles: null })).toBeNull();
    // Chosen before any ZIP code is typed: the same line, in the same place.
    expect(formProblem("Mine", { ...newForm(), miles: null })).toEqual({ field: "miles", message: ANY_DISTANCE_NEEDS_MORE });
  });

  it("is null when nothing stops it", () => {
    expect(formProblem("Mine", typing)).toBeNull();
  });
});

describe("what a fill would overwrite", () => {
  const before = { ...newForm(), zip: "02139", miles: 25, age: "40", sex: "FEMALE" as const };
  it("names the ZIP code, distance, age and sex that would change", () => {
    expect(overwritten(before, { ...before, zip: "53703", miles: 100, age: "36", sex: "MALE" })).toEqual(["ZIP code", "distance", "age", "sex"]);
    expect(overwritten(before, { ...before, age: "36" })).toEqual(["age"]);
  });
  it("does not count a field that was empty, or a distance with no ZIP code to measure from", () => {
    const blank = newForm();
    expect(overwritten(blank, { ...blank, zip: "53703", miles: 100, age: "36", sex: "MALE" })).toEqual([]);
  });
  it("does not count what stays the same", () => {
    expect(overwritten(before, before)).toEqual([]);
  });
  it("counts any distance as a distance the fill would change", () => {
    expect(overwritten({ ...before, miles: null }, { ...before, miles: 50 })).toEqual(["distance"]);
    expect(overwritten({ ...before, miles: null }, { ...before, miles: null })).toEqual([]);
  });
  it("names the healthy-volunteers tick when the fill would flip it", () => {
    expect(overwritten(before, { ...before, healthy: !before.healthy })).toEqual(["healthy-volunteers tick"]);
    expect(overwritten(before, { ...before, age: "36", healthy: !before.healthy })).toEqual(["age", "healthy-volunteers tick"]);
  });
  it("asks in words", () => {
    expect(replaceAsk(["age"])).toBe("This replaces the age in this form with the one in your Profile. Go on?");
    expect(replaceAsk(["ZIP code", "distance", "sex"])).toBe("This replaces the ZIP code, distance and sex in this form with the ones in your Profile. Go on?");
  });
});

describe("the line under Private", () => {
  it("warns when a Watch that others may follow is being made private", () => {
    expect(privateSays({ editing: true, wasPrivate: false, isPrivate: true })).toBe("Anyone else following it will stop getting Alerts.");
  });
  it("says nothing otherwise", () => {
    expect(privateSays({ editing: true, wasPrivate: true, isPrivate: true })).toBeNull();
    expect(privateSays({ editing: true, wasPrivate: false, isPrivate: false })).toBeNull();
    expect(privateSays({ editing: false, wasPrivate: false, isPrivate: true })).toBeNull();
  });
});

describe("the button that says what the Watch finds", () => {
  const some = (n: number) => Array.from({ length: n }, (_, i) => ({ nctId: `NCT${i}` }) as Trial);
  it("says there is not enough to ask with", () => {
    expect(matchButton({ kind: "idle" })).toBe("See what it finds");
  });
  it("says it is asking", () => {
    expect(matchButton({ kind: "asking" })).toBe("Checking…");
  });
  it("counts the Trials it got", () => {
    expect(matchButton({ kind: "list", trials: some(12) })).toBe("12 match now");
    expect(matchButton({ kind: "list", trials: some(1) })).toBe("1 match now");
    expect(matchButton({ kind: "list", trials: some(0) })).toBe("0 match now");
  });
  it("does not claim a count when the list may have been cut short", () => {
    expect(matchButton({ kind: "list", trials: some(PREVIEW_CAP) })).toBe(`${PREVIEW_CAP} or more match now`);
  });
  it("offers the sheet when the answer failed", () => {
    expect(matchButton({ kind: "failed", message: "x" })).toBe("See what it finds");
  });
});

describe("what is set under More", () => {
  it("counts the groups that differ from a new Watch", () => {
    expect(moreSet(newForm())).toBe(0);
    expect(moreSet({ ...newForm(), age: "30", sex: "MALE" })).toBe(2);
    expect(moreSet({ ...newForm(), phases: ["PHASE1"], kinds: ["DRUG"], statuses: [] })).toBe(3);
  });
  it("does not count what is outside More", () => {
    expect(moreSet({ ...newForm(), conditions: "asthma", terms: "x", zip: "53703", healthy: false, clinics: ["fortrea-madison"] })).toBe(0);
  });
});

describe("whether a Profile has anything to fill from", () => {
  const empty = { zip: null, birthYear: null, sex: null, conditions: [] as string[] };
  it("is false for an empty Profile", () => {
    expect(profileHasSomething(empty)).toBe(false);
  });
  it("is true for any one of the four facts", () => {
    expect(profileHasSomething({ ...empty, zip: "53703" })).toBe(true);
    expect(profileHasSomething({ ...empty, birthYear: 1988 })).toBe(true);
    expect(profileHasSomething({ ...empty, sex: "MALE" })).toBe(true);
    expect(profileHasSomething({ ...empty, conditions: ["asthma"] })).toBe(true);
  });
});

describe("the Recent matches sheet with nothing to ask about", () => {
  it("says what would give it something", () => {
    expect(nothingToAsk(newForm())).toBe("Add a ZIP code, pick a Clinic, or type a condition or keyword, to see what it finds.");
  });
  it("does not ask for a ZIP code from a form that has one and looks any distance", () => {
    expect(nothingToAsk({ ...newForm(), zip: "68508", miles: null })).toBe("With any distance, a Watch needs a condition, a keyword or a Clinic.");
    expect(nothingToAsk({ ...newForm(), miles: null })).toBe("With any distance, a Watch needs a condition, a keyword or a Clinic.");
  });
  it("is not thrown off by a half-typed age or ZIP code", () => {
    expect(nothingToAsk({ ...newForm(), zip: "68508", miles: null, age: "3x" })).toBe("With any distance, a Watch needs a condition, a keyword or a Clinic.");
    expect(nothingToAsk({ ...newForm(), zip: "685", age: "3x" })).toBe("Add a ZIP code, pick a Clinic, or type a condition or keyword, to see what it finds.");
  });
});
