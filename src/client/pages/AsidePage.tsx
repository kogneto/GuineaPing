import type { ClinicItem, Opening } from "../../shared/api";
import { openingRef } from "../../shared/deal";
import { CLINICS_URL, useOpeningActions } from "../actions";
import { useData } from "../cache";
import { OpeningRow, type RowClinic } from "../components/OpeningRow";
import { Async, Empty, TopBar } from "../kit";
import { useScreen } from "../router";
import { saveWalk } from "../walk";
import { neighbourOf } from "./clinicsView";
import { useFocusAfterRemoval } from "./KeptPage";
import "./kept.css";

type Aside = { opening: Opening; clinic: RowClinic };

/** Set aside: what the Member has set aside, in the two ways, each with a way to put it back. */
export function AsidePage() {
  useScreen("Set aside");
  const state = useData<ClinicItem[]>(CLINICS_URL);
  return (
    <div className="screen">
      <TopBar title="Set aside" back={{ to: "/", label: "Openings" }} />
      <Async state={state} what="what you set aside" rows={3}>
        {(clinics) => <Asides clinics={clinics} />}
      </Async>
    </div>
  );
}

function Asides({ clinics }: { clinics: ClinicItem[] }) {
  const actions = useOpeningActions();
  const set = clinics.filter((c) => !c.offList).flatMap((c): Aside[] => c.openings.filter((o) => o.mark).map((opening) => ({ opening, clinic: c })));
  const group = (mark: "not_this_time" | "not_for_me") => set.filter((a) => a.opening.mark === mark);
  const backId = (a: Aside) => `aside-back-${a.opening.id}`;
  const leaving = useFocusAfterRemoval(set.map(backId));
  const refs = [...group("not_this_time"), ...group("not_for_me")].map((a) => openingRef(a.opening.id));

  if (set.length === 0) {
    return (
      <Empty title="Nothing set aside" />
    );
  }

  const list = (items: Aside[]) => (
    <div className="rows">
      {items.map((a) => (
        <OpeningRow key={a.opening.id} opening={a.opening} clinic={a.clinic} onOpen={() => saveWalk({ from: "/aside", label: "Set aside", refs }, openingRef(a.opening.id))}>
          <div className="kept-change">
            <button
              type="button"
              id={backId(a)}
              className="btn quiet"
              aria-label={`Put back ${a.opening.title}`}
              onClick={async () => {
                const cancel = leaving(backId(a), neighbourOf(items.map(backId), backId(a)));
                if (!(await actions.mark(a.opening, null))) cancel();
              }}
            >
              Put back
            </button>
          </div>
        </OpeningRow>
      ))}
    </div>
  );
  const thisTime = group("not_this_time");
  const forMe = group("not_for_me");
  return (
    <>
      {thisTime.length > 0 && (
        <section aria-labelledby="aside-this-time">
          <h2 className="group-head" id="aside-this-time">
            Not this time
          </h2>
          {list(thisTime)}
        </section>
      )}
      {forMe.length > 0 && (
        <section aria-labelledby="aside-for-me">
          <h2 className="group-head" id="aside-for-me">
            Not for me
          </h2>
          <p className="muted fs-14 aside-says">Hides the study at that Clinic, every group. Putting one back brings back every entry of it.</p>
          {list(forMe)}
        </section>
      )}
    </>
  );
}
