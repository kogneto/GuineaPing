import { useEffect, useRef, type ReactNode } from "react";
import type { KeptList, KeptOpening } from "../../shared/api";
import { openingRef } from "../../shared/deal";
import { todayHere } from "../../shared/days";
import { KEPT_URL, useOpeningActions } from "../actions";
import { useData } from "../cache";
import { changeSays } from "../changes";
import { OpeningRow } from "../components/OpeningRow";
import { Async, Empty, TopBar, useToast } from "../kit";
import { Link, navigate, useLocation, useScreen, withQuery } from "../router";
import { saveWalk } from "../walk";
import { goneSays, neighbourOf } from "./clinicsView";
import "./kept.css";

const PAGE = 25;

/**
 * Keeps keyboard focus when a pressed button takes its own row away. `present` is the ids of every
 * such button now on screen. Call the returned function before the action runs, with the id about
 * to go and the id of the neighbour's button (see neighbourOf); once the first is no longer
 * present, focus goes to the second (else the screen's h1) after the list has been drawn again.
 * It returns a way to take the plan back, for an action that did not happen.
 */
export function useFocusAfterRemoval(present: string[]): (gone: string, to: string | null) => () => void {
  const pending = useRef<{ gone: string; to: string | null } | null>(null);
  const key = present.join(" ");
  useEffect(() => {
    const p = pending.current;
    if (!p || present.includes(p.gone)) return;
    pending.current = null;
    requestAnimationFrame(() => ((p.to && document.getElementById(p.to)) || document.querySelector<HTMLElement>("h1"))?.focus());
  }, [key]);
  return (gone, to) => {
    const plan = { gone, to };
    pending.current = plan;
    return () => {
      if (pending.current === plan) pending.current = null;
    };
  };
}

/** Kept: the Openings a Member keeps to come back to, those that changed first, and the way to Set aside. */
export function KeptPage() {
  useScreen("Kept");
  const state = useData<KeptList>(KEPT_URL);
  return (
    <div className="screen">
      <TopBar title="Kept" back={{ to: "/", label: "Openings" }} />
      <Async state={state} what="what you kept" rows={4}>
        {(list) => <Kept list={list} />}
      </Async>
    </div>
  );
}

function Kept({ list }: { list: KeptList }) {
  const actions = useOpeningActions();
  const { say } = useToast();
  const { query, search } = useLocation();
  const today = todayHere();
  const shown = Math.max(PAGE, Number(query.get("n")) || PAGE);
  const changed = list.openings.filter((o) => o.change);
  const rest = list.openings.filter((o) => !o.change);
  const restShown = rest.slice(0, shown);
  // What the arrows on an Opening's page walk through: the rows on screen, in order.
  const refs = [...changed, ...restShown].map((o) => openingRef(o.id));
  const okId = (o: KeptOpening) => `kept-ok-${o.id}`;
  // OK takes its row out of Changed; focus goes to the next row's OK.
  const okIds = changed.map(okId);
  const leaving = useFocusAfterRemoval(okIds);

  if (list.openings.length === 0) {
    return (
      <>
        <Empty title="Nothing kept yet" action={<Link to="/" className="btn">See Openings</Link>}>
          Tap the star on an Opening to keep it here.
        </Empty>
        <Foot list={list} />
      </>
    );
  }

  const row = (o: KeptOpening, note?: ReactNode) => (
    <OpeningRow key={o.id} opening={o} clinic={o.clinic} faded={o.goneAt !== null} onKeep={(kept) => void actions.keep(o, kept)} onOpen={() => saveWalk({ from: `/kept${search}`, label: "Kept", refs, ...(rest.length > shown && { more: true }) }, openingRef(o.id))}>
      {note}
    </OpeningRow>
  );

  return (
    <>
      {changed.length > 0 && (
        <section aria-labelledby="kept-changed">
          <h2 className="group-head" id="kept-changed">
            Changed
          </h2>
          <div className="rows">
            {changed.map((o) =>
              row(
                o,
                <div className="kept-change">
                  <p>{changeSays(o.change!, today)}</p>
                  <button
                    type="button"
                    id={okId(o)}
                    className="btn quiet"
                    aria-label={`OK, seen: ${o.title}`}
                    onClick={async () => {
                      const stay = leaving(okId(o), neighbourOf(okIds, okId(o)));
                      if (await actions.seen(o)) say(`Seen: ${o.title}.`);
                      else {
                        stay();
                        say(`Couldn't save that you have seen ${o.title}. Try again.`);
                      }
                    }}
                  >
                    OK
                  </button>
                </div>,
              ),
            )}
          </div>
        </section>
      )}
      {rest.length > 0 && (
        <section aria-labelledby="kept-rest">
          <h2 className="group-head" id="kept-rest">
            {changed.length > 0 ? "The rest" : `Kept · ${list.openings.length}`}
          </h2>
          <div className="rows">{restShown.map((o) => row(o, o.goneAt !== null ? <p className="muted fs-14 kept-gone">{goneSays(o.goneAt, today)}</p> : undefined))}</div>
          {rest.length > shown && (
            <button type="button" className="btn quiet kept-more" onClick={() => navigate(withQuery({ n: String(shown + PAGE) }), { replace: true })}>
              Show {Math.min(PAGE, rest.length - shown)} more
            </button>
          )}
        </section>
      )}
      <Foot list={list} />
    </>
  );
}

/** What is not on the list and where it is: kept Openings at a Clinic taken off the list, and Set aside. */
function Foot({ list }: { list: KeptList }) {
  const n = list.offList;
  return (
    <>
      {n > 0 && (
        <p className="kept-off">
          {n === 1 ? "1 kept Opening is at a Clinic" : `${n} kept Openings are at Clinics`} you took off your list.{" "}
          <Link to="/clinics/all?off=1">Put the Clinic back to see it ›</Link>
        </p>
      )}
      <Link to="/aside" className="kept-aside">
        Set aside ›
      </Link>
      <p className="muted fs-12 kept-foot">Kept Openings show whatever your limits are.</p>
    </>
  );
}
