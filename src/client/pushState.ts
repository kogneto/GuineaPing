/** What this device's Push set-up is, worked out before the Member presses anything. Pure, so the order of precedence is tested as a table. */

export type PushPermission = "default" | "granted" | "denied" | "unsupported";

export type PushStateInput = {
  /** pushSupport().kind */
  support: "ok" | "needs-home-screen" | "unsupported";
  /** Notification.permission, or "unsupported" where the browser has none. */
  permission: PushPermission;
  /** Whether the server has a key; undefined while that has not been answered. */
  hasKey: boolean | undefined;
  /** This browser's subscription endpoint; null when it has none; undefined while not yet known. */
  endpoint: string | null | undefined;
  /** The Member's Devices as the server told them (with the same endpoint asked); null while not loaded. */
  devices: { thisDevice: boolean }[] | null;
};

export type PushState = "checking" | "no-key" | "needs-home-screen" | "unsupported" | "blocked" | "here" | "allowed" | "off";

/**
 * The first that holds. The order is the old Devices page's where rest.md's table differs: the
 * Home Screen steps, then an unsupported browser, then no key, as before. A blocked permission
 * comes before a stored Device for this browser (a Device that cannot receive is not "on").
 * "checking" while what the answer needs is not known yet.
 */
export function pushStateOf(i: PushStateInput): PushState {
  if (i.support === "needs-home-screen") return "needs-home-screen";
  if (i.support === "unsupported") return "unsupported";
  if (i.hasKey === undefined) return "checking";
  if (!i.hasKey) return "no-key";
  if (i.permission === "denied") return "blocked";
  if (i.endpoint === undefined || i.devices === null) return "checking";
  if (i.endpoint !== null && i.devices.some((d) => d.thisDevice)) return "here";
  return i.permission === "granted" ? "allowed" : "off";
}

/** The name of the one button a state has, or null. */
export function pushControlOf(state: PushState): string | null {
  return state === "off" ? "Turn on Pushes" : state === "allowed" ? "Set up this device" : null;
}
