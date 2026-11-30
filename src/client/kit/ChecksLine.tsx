import { createContext, useContext, useState } from "react";
import type { CheckStatus } from "../../shared/api";
import { ago, api } from "../api";
import { dropCached } from "../cache";
import { failureReason } from "../changes";
import { StatusLine } from "./StatusLine";
import { useToast } from "./Toast";

const isLocal = typeof location !== "undefined" && location.hostname === "localhost";

/** What the shell knows about the hourly Check, for any page that wants to say it. `refresh` asks again. */
export const StatusContext = createContext<{ status: CheckStatus | null; refresh: () => Promise<void> }>({ status: null, refresh: async () => {} });
export const useChecks = () => useContext(StatusContext);

/**
 * The warning line about the Checks, drawn only when they are late (ClinicalTrials.gov has not
 * been read for a while). When Checks are fine it draws nothing; the "last checked" words are
 * ChecksFoot's, at the foot of a list.
 */
export function ChecksLine({ status }: { status: CheckStatus | null }) {
  if (!status?.stale) return null;
  return (
    <StatusLine tone="warn">
      {status.lastCheckedAt
        ? `ClinicalTrials.gov was last checked ${ago(status.lastCheckedAt)}. New Trials will appear once Checks work again.`
        : "Checks of ClinicalTrials.gov are failing. New Trials will appear once they work again."}
    </StatusLine>
  );
}

/** The foot line of a Trials list: when ClinicalTrials.gov was last checked, and on localhost the button that runs a Check. */
export function ChecksFoot({ status }: { status: CheckStatus | null }) {
  if (!status) return null;
  return (
    // 12px from the token: the kit's .status-line sets 14px, and a rule here cannot be added to styles.css.
    <p className="status-line" style={{ fontSize: "var(--fs-12)", marginTop: "var(--s-4)" }}>
      {status.lastCheckedAt ? `ClinicalTrials.gov last checked ${ago(status.lastCheckedAt)}.` : "ClinicalTrials.gov has not been checked yet."}
      {isLocal && <DevCheckButton />}
    </p>
  );
}

/** Local development only: the Worker refuses this route anywhere but localhost. */
function DevCheckButton() {
  const { refresh } = useChecks();
  const { say } = useToast();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      const r = await api<{ ok: boolean; alertsCreated: number; error?: string }>("/api/dev/check", "POST");
      say(r.ok ? `Check done: ${r.alertsCreated} new ${r.alertsCreated === 1 ? "Alert" : "Alerts"}.` : `Check failed: ${r.error ?? "no reason given"}.`);
      dropCached("/api/alerts");
      await refresh();
    } catch (e) {
      say(`Check failed. ${failureReason(e)}`);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      {" "}
      <button type="button" className="link" onClick={run} disabled={busy} style={{ minHeight: 44 }}>
        {busy ? "Checking…" : "Run a Check now"}
      </button>
    </>
  );
}
