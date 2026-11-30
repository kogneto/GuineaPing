import { useEffect, useRef } from "react";
import type { Trial, Watch } from "../../shared/api";
import { criteriaRows } from "../../shared/criteria";
import { locationsText } from "../../shared/plain";
import { useData } from "../cache";
import { failureReason } from "../changes";
import { Illustration } from "../components/Illustration";
import { TrialClinics } from "../components/TrialCard";
import { TrialRow } from "../components/TrialRow";
import { Async, Chip, Disclosure, Empty, StatusLine, SwitchRow, TopBar } from "../kit";
import { Link, navigate, useLocation, useScreen, withQuery } from "../router";
import { useFollow } from "./WatchesPage";
import { PRIVATE_SAYS, RECENT_SAYS, alertsOn, canSortNearest, capSays, failingSays, inOrder, moreSays, postedSays, recentUrl, shownCount, watchUrl } from "./watchSays";
import "./watch.css";

const rowId = (nctId: string) => `wp-trial-${nctId}`;

/** What the Watch looks for, as a table, and what it sends Alerts on. */
function Looks({ watch }: { watch: Watch }) {
  return (
    <Disclosure title="What it looks for">
      <dl className="wp-table">
        {criteriaRows(watch.criteria).map(([label, text]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      <p className="wp-alerts-on">{alertsOn(watch.knows)}</p>
    </Disclosure>
  );
}

/** Under a Recent match, outside its link: the Clinics that list the Trial, and the sites beyond the nearest. */
export function MatchExtras({ trial }: { trial: Trial }) {
  const sites = trial.locations.length > 1 ? locationsText(trial.locations) : null;
  return (
    <div className="wp-extra">
      <TrialClinics trial={trial} />
      {sites && <p className="wp-sites">{sites}</p>}
    </div>
  );
}

/** Trials first posted in the last 30 days that match the Watch, nearest first when the Member asks, 25 at a time. */
function Recent({ id }: { id: string }) {
  const state = useData<Trial[]>(recentUrl(id));
  const { query } = useLocation();
  const nearest = query.get("near") === "1";
  const shown = shownCount(query.get("n"));
  // The first row a press of "Show more" brings in takes focus, so the press never leaves it on a button that has gone.
  const focusAt = useRef<string | null>(null);
  useEffect(() => {
    const at = focusAt.current;
    if (!at) return;
    focusAt.current = null;
    document.getElementById(rowId(at))?.focus();
  }, [shown]);

  const trials = state.data;
  let body;
  if (trials === null && state.error) {
    body = (
      <div className="wp-fail" role="alert">
        <p>{failureReason(state.error)}</p>
        <button type="button" className="btn quiet" onClick={() => void state.reload()}>
          Try again
        </button>
      </div>
    );
  } else if (trials === null) {
    body = (
      <div className="wp-asking" role="status">
        <Illustration name="reading" size="xs" />
        <p>Asking ClinicalTrials.gov…</p>
      </div>
    );
  } else if (!trials.length) {
    body = (
      <Empty title="Nothing posted in the last 30 days matches.">
        <p>Still watching for new ones.</p>
      </Empty>
    );
  } else {
    const ordered = inOrder(trials, nearest);
    const visible = ordered.slice(0, shown);
    const more = moreSays(ordered.length, shown);
    body = (
      <>
        {canSortNearest(trials) && (
          <div className="chips">
            <Chip pressed={nearest} onClick={() => navigate(withQuery({ near: nearest ? null : "1" }), { replace: true, keepFocus: true })}>
              Nearest first
            </Chip>
          </div>
        )}
        <p className="visually-hidden" role="status">
          {canSortNearest(trials) ? (nearest ? "Showing nearest first." : "Showing newest first.") : ""}
        </p>
        <div className="rows">
          {visible.map((t) => (
            <TrialRow key={t.nctId} trial={t} href={t.url} id={rowId(t.nctId)} foot={postedSays(t)} wrap>
              <MatchExtras trial={t} />
            </TrialRow>
          ))}
        </div>
        {!more && capSays(trials.length) && <p className="wp-cap">{capSays(trials.length)}</p>}
        {more && (
          <button
            type="button"
            className="btn quiet wp-more"
            onClick={() => {
              focusAt.current = ordered[shown]?.nctId ?? null;
              navigate(withQuery({ n: String(shown + 25) }), { replace: true, keepFocus: true });
            }}
          >
            {more}
          </button>
        )}
      </>
    );
  }
  return (
    <section aria-labelledby="wp-recent">
      <h2 className="group-head" id="wp-recent">
        Recent matches
      </h2>
      <p className="wp-recent-says">{RECENT_SAYS}</p>
      {body}
    </section>
  );
}

function WatchBody({ watch }: { watch: Watch }) {
  const follow = useFollow();
  return (
    <>
      {watch.private && (
        <p className="wp-private">
          <span className="wp-tag">Private</span> {PRIVATE_SAYS}
        </p>
      )}
      {watch.failing && <StatusLine tone="warn">{failingSays(watch.isOwner)}</StatusLine>}
      <SwitchRow label="Follow this Watch" checked={watch.following} onChange={(on) => void follow(watch, on)} />
      <Looks watch={watch} />
      <Recent id={watch.id} />
    </>
  );
}

/** A Watch: its name, the switch that follows it, what it looks for, and the Trials it matched in the last 30 days. */
export function WatchPage({ id }: { id: string }) {
  const state = useData<Watch>(watchUrl(id));
  const watch = state.data;
  // The Watch was deleted, or made Private by its Owner, or never was: the server says 404 either way.
  const gone = state.error?.status === 404;
  useScreen(gone ? "That Watch is gone" : watch ? watch.name : null);

  return (
    <div className="screen">
      <TopBar
        title={gone ? "That Watch is gone" : watch ? watch.name : "Watch"}
        back={{ to: "/watches", label: "Watches" }}
        actions={
          watch?.isOwner && !gone ? (
            <Link to={`/watches/${id}/edit`} className="btn quiet">
              Edit
            </Link>
          ) : undefined
        }
      />
      {gone ? (
        <Empty
          title="That Watch is gone"
          action={
            <Link to="/watches" className="btn">
              See Watches
            </Link>
          }
        />
      ) : (
        <Async state={state} what="the Watch" rows={4}>
          {(w) => <WatchBody watch={w} />}
        </Async>
      )}
    </div>
  );
}
