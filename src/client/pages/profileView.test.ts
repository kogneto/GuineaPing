import { describe, expect, it } from "vitest";
import type { Profile } from "../../shared/api";
import { bodyFrom, fieldOfProblem, formFrom, isChanged, splitConditions } from "./profileView";

const empty: Profile = { birthYear: null, sex: null, zip: null, miles: null, healthyVolunteer: true, conditions: [], heightIn: null, weightLb: null, nicotine: null, lastDonationOn: null };
const full: Profile = { birthYear: 1988, sex: "MALE", zip: "53703", miles: 100, healthyVolunteer: false, conditions: ["asthma", "eczema"], heightIn: 70.5, weightLb: 180, nicotine: "no", lastDonationOn: "2026-10-20" };

describe("formFrom", () => {
  it("fills a Member who never saved a Profile with the defaults: healthy volunteer ticked, 50 miles, the rest empty", () => {
    expect(formFrom(empty)).toEqual({ birthYear: "", sex: "", zip: "", miles: 50, healthy: true, conditions: "", feet: "", inches: "", weight: "", nicotine: "", lastDonation: "" });
  });
  it("shows a saved Profile as it was given, height as feet and inches", () => {
    expect(formFrom(full)).toEqual({ birthYear: "1988", sex: "MALE", zip: "53703", miles: 100, healthy: false, conditions: "asthma, eczema", feet: "5", inches: "10.5", weight: "180", nicotine: "no", lastDonation: "2026-10-20" });
  });
  it("shows whole feet as 0 inches", () => {
    expect(formFrom({ ...empty, heightIn: 72 })).toMatchObject({ feet: "6", inches: "0" });
  });
});

describe("isChanged", () => {
  it("is false for the form as loaded, and for a change typed back", () => {
    const was = formFrom(full);
    expect(isChanged(formFrom(full), was)).toBe(false);
    expect(isChanged({ ...was, zip: "5370" }, was)).toBe(true);
    expect(isChanged({ ...was, zip: was.zip }, was)).toBe(false);
  });
  it("notices each kind of field", () => {
    const was = formFrom(empty);
    expect(isChanged({ ...was, healthy: false }, was)).toBe(true);
    expect(isChanged({ ...was, sex: "FEMALE" }, was)).toBe(true);
  });
});

describe("isChanged and the distance", () => {
  it("does not count a distance alone while there is no ZIP code, since the server keeps none", () => {
    const was = formFrom(empty);
    expect(isChanged({ ...was, miles: 25 }, was)).toBe(false);
    expect(isChanged({ ...was, miles: 25, zip: "0213" }, was)).toBe(true);
  });
  it("counts it with a ZIP code", () => {
    const was = formFrom(full);
    expect(isChanged({ ...was, miles: was.miles === 25 ? 10 : 25 }, was)).toBe(true);
  });
});

describe("bodyFrom", () => {
  it("sends an empty form as nothing given, with the distance and the tick", () => {
    expect(bodyFrom(formFrom(empty))).toEqual({ birthYear: null, sex: null, zip: null, miles: 50, healthyVolunteer: true, conditions: [], heightIn: null, weightLb: null, nicotine: null, lastDonationOn: null });
  });
  it("sends height as inches, trimmed text for the rest, and the conditions as a list", () => {
    const f = { ...formFrom(full), feet: " 5 ", inches: "9", weight: " 165 ", conditions: "asthma; eczema,\n  asthma , " };
    expect(bodyFrom(f)).toMatchObject({ heightIn: 69, weightLb: "165", conditions: ["asthma", "eczema", "asthma"] });
  });
  it("counts a missing feet or inches box as 0", () => {
    expect(bodyFrom({ ...formFrom(empty), inches: "6" }).heightIn).toBe(6);
    expect(bodyFrom({ ...formFrom(empty), feet: "5" }).heightIn).toBe(60);
  });
  it("sends text that is not a number as x, so the server can say so", () => {
    expect(bodyFrom({ ...formFrom(empty), feet: "five" }).heightIn).toBe("x");
  });
});

describe("splitConditions", () => {
  it("cuts at commas, semicolons and new lines and drops blanks", () => {
    expect(splitConditions("a, b;c\n\n d ,,")).toEqual(["a", "b", "c", "d"]);
    expect(splitConditions("  ")).toEqual([]);
  });
});

describe("fieldOfProblem", () => {
  it.each([
    ["Enter the year you were born, as four digits", "birthYear"],
    ["Unknown sex OTHER", "sex"],
    ["Enter a 5-digit US ZIP code", "zip"],
    ["GuineaPing doesn't know the ZIP code 00000. Check it, or try a nearby one.", "zip"],
    ["Pick one of the distances offered", "miles"],
    ["Enter your height, between 3 and 8 feet", "feet"],
    ["Enter your weight in pounds, between 50 and 700", "weight"],
    ["Say yes or no to nicotine, or leave it empty", "nicotine"],
    ["Enter the day of your last donation, today or earlier", "lastDonation"],
  ])("puts %j under %s", (message, field) => {
    expect(fieldOfProblem(message)).toBe(field);
  });
  it("places no other problem", () => {
    expect(fieldOfProblem("Request failed (500)")).toBeNull();
    expect(fieldOfProblem("Couldn't reach GuineaPing")).toBeNull();
  });
});
