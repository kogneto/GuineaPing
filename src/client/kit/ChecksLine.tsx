import { createContext, useContext, useState } from "react";
import type { CheckStatus } from "../../shared/api";
import { ago, api } from "../api";
import { StatusLine } from "./StatusLine";

const isLocal = typeof location !== "undefined" && location.hostname === "localhost";

/** What the shell knows about the hourly Check, for any page that wants to say it. `refresh` asks again. */
export const StatusContext = createContext<{ status: CheckStatus | null; refresh: () => Promise<void> }>({ status: null, refresh: async () => {} });
export const useChecks = () => useContext(StatusContext);

/**
 * One status line about the Checks: late (when ClinicalTrials.gov has not been read for a while),
 * or when it was last read. The Trials screens carry it; the tab bar only shows a dot.
 */
export function ChecksLine({ status }: { status: CheckStatus | null }) {
  if (!status) return null;
  const late = status.stale;
  const text = late
    ? status.lastCheckedAt
      ? `ClinicalTrials.gov was last checked ${ago(status.lastCheckedAt)}. New Trials will appear once Checks work again.`
      : "Checks of ClinicalTrials.gov are failing. New Trials will appear once they work again."
    : status.lastCheckedAt
      ? `ClinicalTrials.gov last checked ${ago(status.lastCheckedAt)}`
      : "Not checked yet";
  return (
    <StatusLine tone={late ? "warn" : undefined}>
      {text}
      {isLocal && <DevCheckButton />}
    </StatusLine>
  );
}

/** Local development only: the Worker refuses this route anywhere but localhost. */
function DevCheckButton() {
  const { refresh } = useChecks();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      const r = await api<{ ok: boolean; alertsCreated: number; error?: string }>("/api/dev/check", "POST");
      alert(r.ok ? `Check done: ${r.alertsCreated} new Alert(s). Reload to see them.` : `Check failed: ${r.error}`);
      await refresh();
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      {" "}
      <button type="button" className="link" onClick={run} disabled={busy}>
        {busy ? "Checking…" : "Run a Check now (dev)"}
      </button>
    </>
  );
}
