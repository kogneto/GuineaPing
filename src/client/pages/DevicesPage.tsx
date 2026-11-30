import { useEffect, useMemo, useRef, useState } from "react";
import type { ClinicItem, Device, Watch } from "../../shared/api";
import { ago, api, ApiError } from "../api";
import { dropCached, setCached, useData } from "../cache";
import { failureReason } from "../changes";
import { Async, RowLink, StatusLine, TopBar, useToast, type AsyncState } from "../kit";
import { currentSubscription, deviceLabel, notificationPermission, pushSupport, subscribe } from "../push";
import { pushControlOf, pushStateOf, type PushState } from "../pushState";
import { useScreen } from "../router";
import "./pushes.css";

const devicesUrl = (endpoint: string | null) => `/api/devices${endpoint ? `?endpoint=${encodeURIComponent(endpoint)}` : ""}`;
const testId = (id: string) => `pu-test-${id}`;

/** The Member's Devices: where their Pushes go. The Alert list works whether or not they have any. */
export function DevicesPage() {
  useScreen("Pushes");
  const { say } = useToast();
  const support = useMemo(() => pushSupport(), []);
  const [permission, setPermission] = useState(notificationPermission);
  // This browser's subscription endpoint: undefined until asked, null when it has none.
  const [endpoint, setEndpoint] = useState<string | null | undefined>(support.kind === "ok" ? undefined : null);
  const [busy, setBusy] = useState<string | null>(null);
  const afterRemoval = useRef<{ gone: string; to: string | null } | null>(null);

  useEffect(() => {
    if (support.kind !== "ok") return;
    let live = true;
    currentSubscription().then(
      (sub) => live && setEndpoint(sub?.endpoint ?? null),
      () => live && setEndpoint(null),
    );
    return () => {
      live = false;
    };
  }, [support.kind]);

  // The Member may change the browser's setting elsewhere and come back.
  useEffect(() => {
    const again = () => setPermission(notificationPermission());
    window.addEventListener("focus", again);
    document.addEventListener("visibilitychange", again);
    return () => {
      window.removeEventListener("focus", again);
      document.removeEventListener("visibilitychange", again);
    };
  }, []);

  const key = useData<{ publicKey: string | null }>("/api/push/key");
  // A key request that failed counts as no key, as it always has.
  const publicKey = key.data ? key.data.publicKey : key.error ? null : undefined;

  const url = endpoint === undefined ? null : devicesUrl(endpoint);
  const found = useData<Device[]>(url);
  const devices: AsyncState<Device[]> = url === null ? { data: null, error: null, loading: true, reload: found.reload } : found;

  const state = pushStateOf({
    support: support.kind,
    permission,
    hasKey: publicKey === undefined ? undefined : publicKey !== null,
    endpoint,
    devices: found.data,
  });

  // After a Remove, focus goes to the next Device's first button, else the h1, once the row has gone.
  useEffect(() => {
    const p = afterRemoval.current;
    if (!p || !found.data || found.data.some((d) => d.id === p.gone)) return;
    afterRemoval.current = null;
    requestAnimationFrame(() => ((p.to && document.getElementById(p.to)) || document.querySelector<HTMLElement>("h1"))?.focus());
  }, [found.data]);

  // When the pressed button leaves because the state changed, focus goes to the status line, not the page body.
  const control = pushControlOf(state);
  const hadControl = useRef(false);
  useEffect(() => {
    if (hadControl.current && !control && (!document.activeElement || document.activeElement === document.body)) {
      requestAnimationFrame(() => document.getElementById("pu-phone-says")?.focus());
    }
    hadControl.current = control !== null;
  }, [control]);

  const turnOn = async () => {
    if (!publicKey || busy) return;
    setBusy("on");
    try {
      const sub = await subscribe(publicKey);
      const json = sub.toJSON();
      const added = await api<Device>("/api/devices", "POST", { endpoint: json.endpoint, keys: json.keys, label: deviceLabel() });
      setEndpoint(sub.endpoint);
      setCached<Device[]>(devicesUrl(sub.endpoint), (old) => [...(old ?? []).filter((x) => x.id !== added.id), added]);
      say("Pushes are on for this device. Try “Send a test” to check.");
    } catch (e) {
      const why = (e as Error).message;
      say(
        why === "denied"
          ? "Pushes are blocked for GuineaPing in this browser. Allow notifications in the browser's site settings, then try again."
          : why === "dismissed"
            ? // The prompt was closed, or the browser never showed it: Chrome quietly holds back requests from
              // new sites and shows only a small bell or "Notifications blocked" note.
              "Pushes weren't allowed. If you didn't see a question, your browser held it back: tap the icon to the left of the web address, open Permissions or Site settings, set Notifications to Allow, then tap the button again."
            : `Couldn't turn Pushes on: ${failureReason(e)}`,
      );
    } finally {
      setPermission(notificationPermission());
      setBusy(null);
    }
  };

  const test = async (d: Device, list: Device[]) => {
    if (busy) return;
    setBusy(`test-${d.id}`);
    try {
      await api(`/api/devices/${d.id}/test`, "POST");
      say(`Test sent to ${d.label}. It should appear within a few seconds.`);
      if (url) dropCached(url);
    } catch (e) {
      if (e instanceof ApiError && e.status === 410) {
        // The server has taken the Device off: the list shows it gone.
        say(`${d.label} no longer accepts Pushes, so it was removed. Turn Pushes on again to add it back.`);
        const next = list[list.findIndex((x) => x.id === d.id) + 1];
        afterRemoval.current = { gone: d.id, to: next ? testId(next.id) : null };
        if (url) dropCached(url);
      } else say(`Couldn't send a test to ${d.label}. ${failureReason(e)}`);
    } finally {
      setBusy(null);
    }
  };

  const remove = async (d: Device, list: Device[]) => {
    if (busy) return;
    if (!confirm(`Stop sending Pushes to ${d.label}?`)) return;
    setBusy(`rm-${d.id}`);
    try {
      await api(`/api/devices/${d.id}`, "DELETE");
      if (d.thisDevice) {
        const sub = await currentSubscription().catch(() => null);
        await sub?.unsubscribe().catch(() => {});
        setEndpoint(null);
      }
      const next = list[list.findIndex((x) => x.id === d.id) + 1];
      afterRemoval.current = { gone: d.id, to: next ? testId(next.id) : null };
      if (url) {
        setCached<Device[]>(url, (old) => old && old.filter((x) => x.id !== d.id));
        dropCached(url);
      }
      say(`Stopped sending Pushes to ${d.label}.`);
    } catch (e) {
      say(`Couldn't remove ${d.label}. ${failureReason(e)}`);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="screen">
      <TopBar title="Pushes" back={{ to: "/settings", label: "You" }} />
      <StatusLine>Phones and browsers that get a Push when an Alert comes in. Every Alert also stays in your Alert list, so nothing is lost if a Push is missed.</StatusLine>

      <section className="pu-section" aria-labelledby="pu-phone-head">
        <h2 className="group-head" id="pu-phone-head">
          This device
        </h2>
        <PhoneBlock state={state} failed={!found.data && !!found.error} onRetry={() => void found.reload()} busy={busy === "on"} locked={busy !== null} onTurnOn={turnOn} />
      </section>

      <GetPushesFor />

      <section className="pu-section" aria-labelledby="pu-devices-head">
        <h2 className="group-head" id="pu-devices-head">
          Your Devices
        </h2>
        <Async state={devices} what="your Devices" rows={2}>
          {(list) =>
            list.length === 0 ? (
              <p className="pu-none">No Device gets your Pushes yet.</p>
            ) : (
              <ul className="pu-devices">
                {list.map((d) => (
                  <li className="pu-device" key={d.id}>
                    <p className="pu-device-name">
                      {d.label}
                      {d.thisDevice && <> <span className="pu-tag">This device</span></>}
                    </p>
                    <p className="pu-device-when">{`Added ${ago(d.createdAt)} · `}
                      {d.lastSentAt ? `Last Push sent ${ago(d.lastSentAt)}` : "No Push sent yet"}</p>
                    <div className="pu-device-actions">
                      <button
                        type="button"
                        id={testId(d.id)}
                        className="btn quiet"
                        aria-disabled={busy !== null}
                        aria-label={busy === `test-${d.id}` ? `Sending a test to ${d.label}` : `Send a test to ${d.label}`}
                        onClick={() => void test(d, list)}
                      >
                        {busy === `test-${d.id}` ? "Sending…" : "Send a test"}
                      </button>
                      <button type="button" className="btn quiet" aria-disabled={busy !== null} aria-label={`Remove ${d.label}`} onClick={() => void remove(d, list)}>
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )
          }
        </Async>
      </section>
    </div>
  );
}

const isHomeScreenApp = () => matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** This device's state in words, and the one control it has. Keeps its height while the device is being checked. */
function PhoneBlock({ state, failed, onRetry, busy, locked, onTurnOn }: { state: PushState; failed: boolean; onRetry: () => void; busy: boolean; locked: boolean; onTurnOn: () => void }) {
  const control = pushControlOf(state);
  const says: Record<PushState, string> = {
    checking: failed ? "Couldn't check this device." : "Checking this device…",
    "no-key": "Pushes aren't set up on the server yet.",
    "needs-home-screen": "Add GuineaPing to your Home Screen first.",
    unsupported: "This browser can't get Pushes. Every Alert is still in your Alert list.",
    blocked: "This device blocks Pushes from GuineaPing.",
    here: "Pushes are on for this device.",
    allowed: "This device allows Pushes but isn't set up yet.",
    off: "Pushes are off for this device.",
  };
  return (
    <div className="pu-phone" aria-busy={state === "checking" && !failed}>
      <p className="pu-phone-says" id="pu-phone-says" role="status" tabIndex={-1}>
        {says[state]}
      </p>
      {state === "needs-home-screen" && (
        <ol className="pu-phone-steps">
          <li>
            Tap the <strong>Share</strong> button in Safari.
          </li>
          <li>
            Choose <strong>Add to Home Screen</strong>, then <strong>Add</strong>.
          </li>
          <li>Open GuineaPing from the Home Screen and come back to this page.</li>
        </ol>
      )}
      {state === "blocked" && (
        <p className="pu-phone-more">
          {isHomeScreenApp()
            ? "To change it, open your phone's Settings, then Notifications, then GuineaPing, and allow notifications."
            : "To change it, tap the icon to the left of the web address, open Permissions or Site settings, and set Notifications to Allow."}
        </p>
      )}
      {state === "checking" && failed && (
        <button type="button" className="btn" onClick={onRetry}>
          Try again
        </button>
      )}
      {control && (
        <button type="button" className="btn" aria-disabled={locked} onClick={onTurnOn}>
          {busy ? "Turning on…" : control}
        </button>
      )}
    </div>
  );
}

/** What Pushes are for, with the counts from the lists already cached. A count that has not loaded is left out of its line. */
function GetPushesFor() {
  const watches = useData<Watch[]>("/api/watches").data;
  const clinics = useData<ClinicItem[]>("/api/clinics").data;
  const following = watches?.filter((w) => w.following).length;
  const pushing = clinics?.filter((c) => c.pushNew && !c.offList).length;
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  return (
    <section className="pu-section" aria-labelledby="pu-get-head">
      <h2 className="group-head" id="pu-get-head">
        What you get Pushes for
      </h2>
      <div className="pu-get">
        <RowLink to="/watches">
          <span className="pu-get-line">
            {following === undefined ? "Alerts from the Watches you follow" : following === 0 ? "Alerts from Watches, none followed yet" : `Alerts from the ${plural(following, "Watch", "Watches")} you follow`}
          </span>
        </RowLink>
        <RowLink to="/clinics/all">
          <span className="pu-get-line">
            {pushing === undefined ? "New Openings at Clinics" : pushing === 0 ? "New Openings at Clinics, none chosen yet" : `New Openings at ${plural(pushing, "Clinic", "Clinics")}`}
          </span>
          <span className="pu-get-more">These show the title, pay, dates and stay on your lock screen.</span>
        </RowLink>
        <RowLink to="/waiting">
          <span className="pu-get-line">The end of a waiting period</span>
        </RowLink>
      </div>
    </section>
  );
}
