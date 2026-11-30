import { useRef } from "react";
import type { ClinicItem } from "../../shared/api";
import { ordered, openingRef } from "../../shared/deal";
import { CLINICS_URL, useOpeningActions } from "../actions";
import { ago } from "../api";
import { useData } from "../cache";
import { OpeningRow, milesSays } from "../components/OpeningRow";
import { Out } from "../components/Out";
import { Async, Empty, StatusLine, SwitchRow, TopBar } from "../kit";
import { Link, navigate, useScreen } from "../router";
import { saveWalk } from "../walk";
import { listedOf, rowEnd, stateSays } from "./clinicsView";
import "./clinics.css";

/** A Clinic that is on the Member's list: its state, its Push, its Openings and what else a Member can do about it. */
function OnList({ clinic }: { clinic: ClinicItem }) {
  const actions = useOpeningActions();
  // A second tap on the switch while the first is being saved would cross it.
  const saving = useRef(false);
  const listed = ordered(
    listedOf(clinic).map((o) => ({ ...o, miles: clinic.miles })),
    "newest",
  );
  const refs = listed.map((o) => openingRef(o.id));
  const none = listed.length === 0 && !!clinic.lastReadAt && !clinic.refused;
  const aside = clinic.openings.length - listed.length;

  const push = async (on: boolean) => {
    if (saving.current) return;
    saving.current = true;
    await actions.push(clinic, on);
    saving.current = false;
  };
  const takeOff = async () => {
    const done = await actions.offList(clinic, true, {
      // Undo brings the Member back to the Clinic only if they are still on the screen it took them to.
      onUndone: () => {
        if (location.pathname === "/clinics/all") navigate(`/clinics/${clinic.id}`);
      },
    });
    if (done) navigate("/clinics/all", { replace: true });
  };

  return (
    <>
      <StatusLine lead>{stateSays(clinic, ago)}</StatusLine>
      {rowEnd(clinic) === "switch" && <SwitchRow label={`Push me when ${clinic.name} lists a new Opening`} checked={clinic.pushNew} onChange={(on) => void push(on)} says="The Push shows the title, pay, dates and stay on your lock screen." />}
      {clinic.read && (
        <>
          {(listed.length > 0 || none) && <h2 className="group-head">Openings</h2>}
          {listed.length > 0 ? (
            <div className="rows">
              {listed.map((o) => (
                <OpeningRow key={o.id} opening={o} onKeep={(kept) => void actions.keep(o, kept)} onOpen={() => saveWalk({ from: `/clinics/${clinic.id}`, label: clinic.name, refs }, openingRef(o.id))} />
              ))}
            </div>
          ) : (
            none && <p className="muted">No Openings on its list right now.</p>
          )}
          {listed.length > 0 && <p className="muted fs-12 clinic-shown">Every Opening on its list is shown here, whatever your limits on Openings are.</p>}
          {aside > 0 && (
            <Link to="/aside" className="clinic-more">
              {aside} set aside ›
            </Link>
          )}
        </>
      )}
      <Links clinic={clinic} />
      <div className="clinic-off-this">
        <button type="button" className="btn quiet" onClick={() => void takeOff()}>
          Take off my list
        </button>
        <p className="muted fs-14">Takes this Clinic and its Openings off your lists and turns its Push off. Put it back from the foot of Clinics.</p>
      </div>
    </>
  );
}

/** Its own list, when GuineaPing has a link to it, and a Watch for Trials that name it. */
function Links({ clinic }: { clinic: ClinicItem }) {
  return (
    <ul className="clinic-links">
      {clinic.url && (
        <li>
          <Out href={clinic.url}>Its own list</Out>
        </li>
      )}
      <li>
        <Link to={`/watches/new?clinic=${clinic.id}`}>Watch for its Trials ›</Link>
        <p className="muted fs-14">Starts a Watch that sends an Alert when a new Trial on ClinicalTrials.gov names this Clinic. It works for every Clinic, because it never visits the Clinic's site.</p>
      </li>
    </ul>
  );
}

/** A Clinic the Member took off their list: its page still opens, but says so and lists none of its Openings. */
function OffList({ clinic }: { clinic: ClinicItem }) {
  const actions = useOpeningActions();
  return (
    <>
      <p className="clinic-off-says">You took this Clinic off your list.</p>
      <button type="button" className="btn" onClick={() => void actions.offList(clinic, false)}>
        Put back
      </button>
      <StatusLine>{stateSays(clinic, ago)}</StatusLine>
      <Links clinic={clinic} />
    </>
  );
}

export function ClinicPage({ id }: { id: string }) {
  const state = useData<ClinicItem[]>(CLINICS_URL);
  const clinic = state.data?.find((c) => c.id === id) ?? null;
  useScreen(clinic ? clinic.name : state.data ? "No such Clinic" : null);

  return (
    <div className="screen">
      <TopBar title={clinic ? clinic.name : "Clinic"} back={{ to: "/clinics/all", label: "Clinics" }}>
        {clinic && <StatusLine>{[clinic.place, ...(clinic.miles === null ? [] : [milesSays(clinic.miles)])].join(" · ")}</StatusLine>}
      </TopBar>
      <Async state={state} what="the Clinics" rows={4}>
        {(clinics) => {
          const found = clinics.find((c) => c.id === id);
          if (!found) {
            return (
              <Empty
                title="No such Clinic"
                action={
                  <Link to="/clinics/all" className="btn">
                    See Clinics
                  </Link>
                }
              />
            );
          }
          return found.offList ? <OffList clinic={found} /> : <OnList clinic={found} />;
        }}
      </Async>
    </div>
  );
}
