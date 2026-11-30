import { useRef } from "react";
import type { ClinicItem } from "../../shared/api";
import { CLINICS_URL, useOpeningActions } from "../actions";
import { isNew, milesSays } from "../components/OpeningRow";
import { Out } from "../components/Out";
import { Async, StatusLine, Switch, TopBar } from "../kit";
import { useData } from "../cache";
import { pushSupport } from "../push";
import { Link, navigate, useLocation, useScreen, withQuery } from "../router";
import { groupClinics, listedOf, neighbourOf, phoneLine, rowEnd, rowSays, statusSays } from "./clinicsView";
import { useFocusAfterRemoval } from "./KeptPage";
import "./clinics.css";

const nameOf = (c: Pick<ClinicItem, "name" | "place">) => `${c.name}, ${c.place}`;

/** One Clinic: the left part opens its page, the right part is its Push switch or a link to its own list. They are side by side because a link cannot hold a button. */
function ClinicLine({ clinic, onPush }: { clinic: ClinicItem; onPush: (clinic: ClinicItem, on: boolean) => void }) {
  const fresh = listedOf(clinic).filter(isNew).length;
  const end = rowEnd(clinic);
  return (
    <li className="clinic-line">
      <Link to={`/clinics/${clinic.id}`} className="clinic-line-main">
        <span className="clinic-line-name">
          {clinic.name} <span className="clinic-line-place">· {clinic.place}</span>
        </span>
        <span className="clinic-line-says">{rowSays(clinic, clinic.miles === null ? null : milesSays(clinic.miles), fresh)}</span>
      </Link>
      {end === "switch" && <Switch checked={clinic.pushNew} onChange={(on) => onPush(clinic, on)} aria-label={`Push for ${nameOf(clinic)}`} />}
      {end === "list" && clinic.url && (
        <Out href={clinic.url} className="clinic-line-list">
          Its list
        </Out>
      )}
    </li>
  );
}

function ClinicGroup({ title, clinics, onPush }: { title: string; clinics: ClinicItem[]; onPush: (clinic: ClinicItem, on: boolean) => void }) {
  if (!clinics.length) return null;
  return (
    <>
      <h2 className="group-head">{title}</h2>
      <ul className="rows clinic-lines">
        {clinics.map((c) => (
          <ClinicLine key={c.id} clinic={c} onPush={onPush} />
        ))}
      </ul>
    </>
  );
}

/** What this phone can do about Pushes, said once under the status and only when it matters. */
function PhoneLine({ clinics }: { clinics: ClinicItem[] }) {
  const permission = typeof Notification === "undefined" ? null : Notification.permission;
  const says = phoneLine(
    clinics.some((c) => c.pushNew),
    pushSupport().kind,
    permission,
  );
  return says ? (
    <StatusLine>
      <Link to="/devices">{says}</Link>
    </StatusLine>
  ) : null;
}

function OffList({ clinics, open }: { clinics: ClinicItem[]; open: boolean }) {
  const actions = useOpeningActions();
  const backId = (c: ClinicItem) => `clinic-back-${c.id}`;
  const ids = clinics.map(backId);
  const leaving = useFocusAfterRemoval(ids);
  if (!clinics.length) return null;
  return (
    <section className="clinics-off">
      <button type="button" className="btn quiet" aria-expanded={open} aria-controls="clinics-off-list" onClick={() => navigate(withQuery({ off: open ? null : "1" }), { replace: true })}>
        Taken off your list · {clinics.length}
      </button>
      {open && (
        <ul id="clinics-off-list" className="rows clinic-lines">
          {clinics.map((c) => (
            <li key={c.id} className="clinic-line">
              <span className="clinic-line-main">
                <span className="clinic-line-name">
                  {c.name} <span className="clinic-line-place">· {c.place}</span>
                </span>
              </span>
              <button
                type="button"
                id={backId(c)}
                className="btn quiet"
                aria-label={`Put back ${nameOf(c)}`}
                onClick={async () => {
                  const cancel = leaving(backId(c), neighbourOf(ids, backId(c)));
                  if (!(await actions.offList(c, false))) cancel();
                }}
              >
                Put back
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ClinicsPage() {
  useScreen("Clinics");
  const state = useData<ClinicItem[]>(CLINICS_URL);
  const actions = useOpeningActions();
  const { query } = useLocation();
  // The switch ignores a tap while the Clinic's last change is being saved, so two cannot cross.
  const saving = useRef(new Set<string>());
  const push = async (clinic: ClinicItem, on: boolean) => {
    if (saving.current.has(clinic.id)) return;
    saving.current.add(clinic.id);
    await actions.push(clinic, on);
    saving.current.delete(clinic.id);
  };

  return (
    <div className="screen">
      <TopBar title="Clinics" back={{ to: "/", label: "Openings" }} />
      <Async state={state} what="the Clinics" rows={6}>
        {(clinics) => {
          const mine = clinics.filter((c) => !c.offList);
          const { read, yourself } = groupClinics(mine);
          return (
            <>
              <StatusLine lead>{statusSays(clinics)}</StatusLine>
              <StatusLine>A Push for a new Opening shows the title, pay, dates and stay on your lock screen.</StatusLine>
              <PhoneLine clinics={mine} />
              <ClinicGroup title="Read by GuineaPing" clinics={read} onPush={push} />
              <ClinicGroup title="Lists you open yourself" clinics={yourself} onPush={push} />
              {!mine.length && <p className="muted">You have taken every Clinic off your list.</p>}
              <OffList clinics={clinics.filter((c) => c.offList)} open={query.get("off") === "1"} />
            </>
          );
        }}
      </Async>
    </div>
  );
}
