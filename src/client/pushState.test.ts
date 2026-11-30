import { describe, expect, it } from "vitest";
import { pushControlOf, pushStateOf, type PushStateInput } from "./pushState";

const base: PushStateInput = { support: "ok", permission: "default", hasKey: true, endpoint: null, devices: [] };
const at = (over: Partial<PushStateInput>): PushStateInput => ({ ...base, ...over });
const here = [{ thisDevice: false }, { thisDevice: true }];
const others = [{ thisDevice: false }];

describe("pushStateOf: one row per state", () => {
  const rows: [string, PushStateInput, string][] = [
    ["no key", at({ hasKey: false }), "no-key"],
    ["iPhone not on the Home Screen", at({ support: "needs-home-screen" }), "needs-home-screen"],
    ["a browser that cannot", at({ support: "unsupported", permission: "unsupported" }), "unsupported"],
    ["permission denied", at({ permission: "denied" }), "blocked"],
    ["this browser is a Device", at({ permission: "granted", endpoint: "https://push/x", devices: here }), "here"],
    ["allowed, no Device for this browser", at({ permission: "granted", endpoint: "https://push/x", devices: others }), "allowed"],
    ["allowed, no subscription at all", at({ permission: "granted", endpoint: null, devices: [] }), "allowed"],
    ["permission still to be asked", at({ permission: "default" }), "off"],
  ];
  it.each(rows)("%s", (_name, input, state) => expect(pushStateOf(input)).toBe(state));
});

describe("pushStateOf: which wins", () => {
  it("the Home Screen steps beat everything, as the old page had it", () => {
    expect(pushStateOf(at({ support: "needs-home-screen", hasKey: false, permission: "denied", devices: here, endpoint: "e" }))).toBe("needs-home-screen");
  });
  it("an unsupported browser beats a missing key", () => {
    expect(pushStateOf(at({ support: "unsupported", hasKey: false }))).toBe("unsupported");
  });
  it("a missing key beats a blocked permission and a stored Device (the old page's order)", () => {
    expect(pushStateOf(at({ hasKey: false, permission: "denied" }))).toBe("no-key");
    expect(pushStateOf(at({ hasKey: false, permission: "granted", endpoint: "e", devices: here }))).toBe("no-key");
  });
  it("a blocked permission beats a stored Device for this browser", () => {
    expect(pushStateOf(at({ permission: "denied", endpoint: "e", devices: here }))).toBe("blocked");
  });
  it("a Device for this browser beats the permission being granted", () => {
    expect(pushStateOf(at({ permission: "granted", endpoint: "e", devices: here }))).toBe("here");
  });
  it("a Device marked as this one counts only when this browser has an endpoint", () => {
    expect(pushStateOf(at({ permission: "granted", endpoint: null, devices: here }))).toBe("allowed");
  });
});

describe("pushStateOf: checking", () => {
  it("while the server key has not answered", () => {
    expect(pushStateOf(at({ hasKey: undefined }))).toBe("checking");
  });
  it("while the endpoint is not known", () => {
    expect(pushStateOf(at({ permission: "granted", endpoint: undefined, devices: null }))).toBe("checking");
  });
  it("while the Devices have not come", () => {
    expect(pushStateOf(at({ permission: "granted", endpoint: "e", devices: null }))).toBe("checking");
    expect(pushStateOf(at({ permission: "default", endpoint: "e", devices: null }))).toBe("checking");
  });
  it("not for what needs neither: the steps, an unsupported browser, a blocked permission", () => {
    expect(pushStateOf(at({ support: "needs-home-screen", hasKey: undefined, endpoint: undefined, devices: null }))).toBe("needs-home-screen");
    expect(pushStateOf(at({ support: "unsupported", hasKey: undefined, endpoint: undefined, devices: null }))).toBe("unsupported");
    expect(pushStateOf(at({ permission: "denied", endpoint: undefined, devices: null }))).toBe("blocked");
  });
  it("not when the key is known to be missing, whatever else is unknown", () => {
    expect(pushStateOf(at({ hasKey: false, endpoint: undefined, devices: null }))).toBe("no-key");
  });
});

describe("pushControlOf", () => {
  it("names the one control a state has", () => {
    expect(pushControlOf("off")).toBe("Turn on Pushes");
    expect(pushControlOf("allowed")).toBe("Set up this device");
  });
  it("gives none to the others", () => {
    for (const s of ["checking", "no-key", "needs-home-screen", "unsupported", "blocked", "here"] as const) expect(pushControlOf(s)).toBeNull();
  });
});
