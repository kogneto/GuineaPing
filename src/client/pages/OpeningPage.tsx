import { useEffect, useRef, useState } from "react";
import type { ClinicItem, KeptList } from "../../shared/api";
import { todayHere } from "../../shared/days";
import type { Change } from "../../shared/kept";
import { OPENING_MARK_LABELS, type OpeningMark } from "../../shared/openings";
import type { PastStudy } from "../../shared/waiting";
import { CLINICS_URL, KEPT_URL, useOpeningActions } from "../actions";
import { getCached, useData } from "../cache";
import { changeSays } from "../changes";
import { isNew, whereSays } from "../components/OpeningRow";
import { Out } from "../components/Out";
import { ActionBar, Async, Empty, StatusLine, SwitchRow, TopBar } from "../kit";
import { goBack, Link, navigate, useScreen } from "../router";
import { dropFromWalk, nextAfter, restoreInWalk, readWalk, walkOf } from "../walk";
import "./opening.css";
import { findOpening, firstSeenSays, goneSays, MARK_MEANS, pushFailedSays, setAsideRefs, waitingLine, type View } from "./openingSays";
import { KeepStar } from "../components/KeepStar";

// ---- The screen ----

export function OpeningPage({ openingRef: ref }: { openingRef: string }) {
  return <OpeningScreen key={ref} openingRef={ref} />;
}

function OpeningScreen({ openingRef: ref }: { openingRef: string }) {
  const clinics = useData<ClinicItem[]>(CLINICS_URL);
  const kept = useData<KeptList>(KEPT_URL);
  const studies = useData<PastStudy[]>("/api/past-studies");
  const actions = useOpeningActions();

  const found = findOpening(ref, clinics.data, kept.data);
  // An Opening the Member stops keeping while it is gone from its Clinic's list leaves the kept list: the page keeps what it showed, no longer kept, so it does not turn into "not on the list" under their hand.
  const last = useRef<View | null>(null);
  if (found) last.current = found;
  const view = found ?? (last.current && { ...last.current, opening: { ...last.current.opening, kept: false } });
  const bothLoaded = clinics.data !== null && kept.data !== null;

  // "Settled" is the kept list having been fetched again since this page opened, so the change it names has not been cleared by this page's own `seen`.
  const [settled, setSettled] = useState(false);
  const keptHere = view?.opening.kept === true;
  useEffect(() => {
    if (keptHere) void kept.reload().then(() => setSettled(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keptHere]);
  const [told, setTold] = useState<Change | null>(null);
  const seen = useRef(false);
  useEffect(() => {
    if (!view || !keptHere || !settled || seen.current) return;
    seen.current = true;
    setTold(view.change);
    void actions.seen(view.opening);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, keptHere, settled]);

  useScreen(view ? view.opening.title : bothLoaded ? "Opening" : null);

  const state = {
    data: view ? { view } : bothLoaded ? { view: null } : null,
    error: view ? clinics.error : clinics.error ?? kept.error,
    loading: !view && !bothLoaded && !clinics.error && !kept.error,
    reload: async () => {
      await Promise.all([clinics.reload(), kept.reload()]);
    },
  };

  return (
    <div className="screen">
      {!state.data?.view && <TopBar title="Opening" back={{ to: "/", label: walkOf(ref)?.label ?? "Openings" }} />}
      <Async state={state} what="the Opening" rows={4}>
        {(data) =>
          data.view ? (
            <OpeningBody view={data.view} which={ref} told={told} studies={studies.data} />
          ) : (
            <Empty title="This Opening isn't on the Clinic's list any more" action={<Link to="/" className="btn">See Openings</Link>}>
              <p>A Clinic takes an Opening down when it fills or ends.</p>
            </Empty>
          )
        }
      </Async>
    </div>
  );
}

const Arrow = ({ up }: { up: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={up ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
  </svg>
);

const PREVIOUS = "opening-previous";
const NEXT = "opening-next";
/** The arrow just pressed, until the next Opening has rendered and it can be given focus again. */
let refocus: typeof PREVIOUS | typeof NEXT | null = null;

function OpeningBody({ view, which, told, studies }: { view: View; which: string; told: Change | null; studies: PastStudy[] | null }) {
  const { opening, clinic, clinicItem, goneAt } = view;
  const actions = useOpeningActions();
  const [pushBusy, setPushBusy] = useState(false);
  // Previous and next keep this component and change the Opening, so a failure is kept with the Opening it was said for:
  // it shows only there, also when the answer comes after the Member has moved on, and it goes when they move.
  const [pushFailed, setPushFailed] = useState<{ which: string; says: string } | null>(null);
  useEffect(() => setPushFailed(null), [which]);
  const today = todayHere();
  const walk = walkOf(which);
  const at = walk ? walk.refs.indexOf(which) : -1;
  const place = `${clinic.name}, ${clinic.place}`;
  const gone = goneAt !== null;
  const noDates = clinic.id.startsWith("pfizer");

  // A step leaves focus where it is, and the arrow that was pressed takes it again once the next Opening has rendered, so a keyboard user can go on pressing it.
  useEffect(() => {
    const pressed = refocus;
    refocus = null;
    if (!pressed) return;
    const arrows = [pressed, pressed === PREVIOUS ? NEXT : PREVIOUS].map((id) => document.getElementById(id));
    const arrow = arrows.find((el): el is HTMLButtonElement => el instanceof HTMLButtonElement && !el.disabled);
    arrow?.focus();
  }, []);

  const step = (to: number, arrow: typeof PREVIOUS | typeof NEXT) => {
    refocus = arrow;
    navigate(`/openings/${walk!.refs[to]}`, { replace: true, keepFocus: true });
  };

  const setAside = async (mark: OpeningMark) => {
    // Where the page goes once this is set aside: Undo brings the Member back here only if they are still there.
    let movedTo: string | null = null;
    // Whether the next Opening took this one's place in history. If the page went back to the list instead, Undo is a step forward from it.
    let tookPlace = false;
    // What left the walk, each with the place it had, so Undo puts all of it back.
    let droppedAt: [ref: string, index: number][] = [];
    const done = await actions.mark(opening, mark, {
      onUndone: () => {
        if (walk && readWalk()?.from === walk.from) for (const [ref, index] of droppedAt) restoreInWalk(ref, index);
        if (location.pathname === movedTo) navigate(`/openings/${which}`, { replace: tookPlace });
      },
    });
    if (!done) return;
    // "Not for me" has set aside every entry of the study: the lists are fresh by now, and the walk steps past all of them.
    const fresh = getCached<ClinicItem[]>(CLINICS_URL);
    const dropped = [which, ...(walk && fresh ? setAsideRefs(walk.refs, fresh) : [])];
    const next = walk ? nextAfter(walk.refs, at, dropped) : undefined;
    droppedAt = walk ? dropped.map((ref): [string, number] => [ref, walk.refs.indexOf(ref)]).filter(([, index]) => index >= 0).sort((a, b) => a[1] - b[1]) : [];
    dropFromWalk(...dropped);
    if (next) {
      movedTo = `/openings/${next}`;
      tookPlace = true;
      navigate(movedTo, { replace: true });
    } else {
      movedTo = new URL(walk?.from ?? "/", location.href).pathname;
      goBack(walk?.from ?? "/");
    }
  };

  const push = async (on: boolean) => {
    setPushBusy(true);
    setPushFailed(null);
    try {
      // The Toast says it and why. The line under the switch stays after the Toast has gone; it is not announced a second time.
      if (!(await actions.push(clinic, on))) setPushFailed({ which, says: pushFailedSays(on) });
    } finally {
      setPushBusy(false);
    }
  };

  const waiting = !noDates && opening.when && studies ? waitingLine(studies, today) : null;

  return (
    <>
      <header className="topbar">
        <div className="topbar-row">
          <button type="button" className="topbar-back" aria-label={`Back to ${walk?.label ?? "Openings"}`} onClick={() => goBack(walk?.from ?? "/")}>
            <span aria-hidden="true">‹</span> {walk?.label ?? "Openings"}
          </button>
          {walk && (
            <div className="topbar-actions">
              <span className="opening-count">
                {at + 1} of {walk.refs.length}
                {walk.more ? " shown" : ""}
              </span>
              <button type="button" id={PREVIOUS} className="opening-step" aria-label="Previous Opening" disabled={at === 0} onClick={() => step(at - 1, PREVIOUS)}>
                <Arrow up />
              </button>
              <button type="button" id={NEXT} className="opening-step" aria-label="Next Opening" disabled={at === walk.refs.length - 1} onClick={() => step(at + 1, NEXT)}>
                <Arrow up={false} />
              </button>
            </div>
          )}
        </div>
      </header>

      {told && <p className="status-line warn opening-told" role="status">{changeSays(told, today)}</p>}
      {gone && told?.kind !== "gone" && <p className="status-line opening-told">{goneSays(goneAt, today)}</p>}
      {opening.mark && (
        <p className="status-line opening-told">
          Set aside: {OPENING_MARK_LABELS[opening.mark]}. {MARK_MEANS[opening.mark](place)}
        </p>
      )}

      <div className="opening-pay">
        {opening.pay ? <p className="opening-pay-figure">{opening.pay}</p> : <p className="opening-pay-none">The Clinic's list doesn't give the pay.</p>}
        {isNew(opening) && !opening.mark && !gone && <span className="tag new">New</span>}
      </div>
      <h1 tabIndex={-1} className="opening-title">
        {opening.title}
      </h1>
      <p className="opening-where">
        <Link to={`/clinics/${clinic.id}`}>{whereSays(clinic)}</Link>
      </p>
      <p className="opening-seen">{firstSeenSays(opening.firstSeenAt, today)}</p>

      {noDates && <p className="opening-note">For this Clinic GuineaPing keeps only the title, pay, who it's for and its study code. Open its page for dates and stay.</p>}
      <dl className="opening-facts">
        {!noDates && (
          <>
            <div>
              <dt>Dates</dt>
              <dd>{opening.when ?? "The Clinic's list doesn't give dates."}</dd>
              {waiting && <dd className="opening-wait">{waiting}</dd>}
            </div>
            <div>
              <dt>Stay</dt>
              <dd>{opening.stay ?? "The Clinic's list doesn't say how long the stay is."}</dd>
            </div>
          </>
        )}
        <div>
          <dt>Who it's for</dt>
          <dd>{opening.who ?? "The Clinic's list doesn't say who it's for."}</dd>
        </div>
        {opening.code && (
          <div>
            <dt>Study code</dt>
            <dd>{opening.code}</dd>
          </div>
        )}
      </dl>

      {!gone && clinicItem?.read && !clinicItem.offList && (
        <div className="opening-push">
          <SwitchRow
            label={`Push me when ${place} lists a new Opening`}
            says="The Push shows the title, pay, dates and stay on your lock screen."
            checked={clinicItem.pushNew}
            busy={pushBusy}
            onChange={(on) => void push(on)}
          />
          {pushFailed?.which === which && <StatusLine tone="warn">{pushFailed.says}</StatusLine>}
        </div>
      )}
      {!gone && clinicItem?.offList && (
        <div className="opening-push">
          <p className="opening-off">You took {place} off your list.</p>
          <button type="button" className="btn quiet" onClick={() => void actions.offList(clinicItem, false)}>
            Put it back
          </button>
        </div>
      )}

      {!gone && !opening.mark && (
        <>
          <h2 className="group-head">Set aside</h2>
          <div className="opening-aside">
            <button type="button" className="btn quiet opening-aside-btn" onClick={() => void setAside("not_this_time")}>
              <span>{OPENING_MARK_LABELS.not_this_time}</span>
              <span className="opening-aside-says">Shows again if the Clinic lists it with new dates or a new group.</span>
            </button>
            {opening.canMarkStudy ? (
              <button type="button" className="btn quiet opening-aside-btn" onClick={() => void setAside("not_for_me")}>
                <span>{OPENING_MARK_LABELS.not_for_me}</span>
                <span className="opening-aside-says">Hides this study at {place}, every group, now and later.</span>
              </button>
            ) : (
              <p className="opening-note">No study code on this entry, so it can't be set aside for good.</p>
            )}
          </div>
        </>
      )}

      <p className="opening-foot">Lists are read about once an hour and can change sooner. Check the Clinic's page before you plan around this.</p>

      <ActionBar>
        {opening.mark ? (
          <button type="button" className="btn quiet opening-keep" onClick={() => void actions.mark(opening, null)}>
            Put back<span className="visually-hidden"> {opening.title}</span>
          </button>
        ) : (
          <button type="button" className="btn quiet opening-keep" aria-pressed={opening.kept} onClick={() => void actions.keep(opening, !opening.kept)}>
            <KeepStar filled={opening.kept} size={20} />
            {opening.kept ? "Kept" : "Keep"}
            <span className="visually-hidden"> {opening.title}</span>
          </button>
        )}
        <Out href={opening.url} className="btn">
          Open at Clinic
        </Out>
      </ActionBar>
    </>
  );
}
